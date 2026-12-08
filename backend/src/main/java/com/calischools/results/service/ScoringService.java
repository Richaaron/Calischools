package com.calischools.results.service;

import com.calischools.results.domain.GradingScale;
import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Score;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.Term;
import com.calischools.results.domain.TermResult;
import com.calischools.results.domain.enums.SchoolSection;
import com.calischools.results.domain.enums.TermName;
import com.calischools.results.exception.BusinessException;
import com.calischools.results.repository.GradingScaleRepository;
import com.calischools.results.repository.ScoreRepository;
import com.calischools.results.repository.StudentRepository;
import com.calischools.results.repository.TermResultRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ScoringService {

    public static final int MAX_FIRST_CA = 20;
    public static final int MAX_SECOND_CA = 20;
    public static final int MAX_EXAM = 60;
    public static final int MAX_TOTAL = 100;

    private final GradingScaleRepository gradingScaleRepository;
    private final ScoreRepository scoreRepository;
    private final TermResultRepository termResultRepository;
    private final StudentRepository studentRepository;

    public ScoringService(GradingScaleRepository gradingScaleRepository,
                          ScoreRepository scoreRepository,
                          TermResultRepository termResultRepository,
                          StudentRepository studentRepository) {
        this.gradingScaleRepository = gradingScaleRepository;
        this.scoreRepository = scoreRepository;
        this.termResultRepository = termResultRepository;
        this.studentRepository = studentRepository;
    }

    public int computeTotal(Integer firstCa, Integer secondCa, Integer exam) {
        int f = firstCa == null ? 0 : firstCa;
        int s = secondCa == null ? 0 : secondCa;
        int e = exam == null ? 0 : exam;
        if (f < 0 || f > MAX_FIRST_CA) {
            throw new BusinessException("First CA score must be between 0 and " + MAX_FIRST_CA);
        }
        if (s < 0 || s > MAX_SECOND_CA) {
            throw new BusinessException("Second CA score must be between 0 and " + MAX_SECOND_CA);
        }
        if (e < 0 || e > MAX_EXAM) {
            throw new BusinessException("Exam score must be between 0 and " + MAX_EXAM);
        }
        int total = f + s + e;
        if (total > MAX_TOTAL) {
            throw new BusinessException("Total score cannot exceed " + MAX_TOTAL);
        }
        return total;
    }

    public GradeInfo gradeFor(SchoolSection section, int total) {
        List<GradingScale> scales = gradingScaleRepository.findBySchoolSectionOrderByOrderIndexAsc(section);
        for (GradingScale scale : scales) {
            if (total >= scale.getMinScore() && total <= scale.getMaxScore()) {
                return new GradeInfo(scale.getGrade(), scale.getRemark());
            }
        }
        return new GradeInfo(null, null);
    }

    public Map<UUID, Integer> recomputeSubjectPositions(List<Score> scores) {
        List<Score> sorted = new ArrayList<>(scores);
        sorted.sort(Comparator.comparingInt((Score s) -> s.getTotal() == null ? 0 : s.getTotal()).reversed());
        Map<UUID, Integer> positions = new HashMap<>();
        int rank = 0;
        Integer previousTotal = null;
        int position = 0;
        for (Score score : sorted) {
            rank++;
            int total = score.getTotal() == null ? 0 : score.getTotal();
            if (previousTotal == null || total != previousTotal) {
                position = rank;
            }
            positions.put(score.getStudent().getId(), position);
            previousTotal = total;
        }
        return positions;
    }

    @Transactional
    public List<TermResult> computeTermResults(SchoolClass schoolClass, Term term) {
        List<Student> students = studentRepository.findBySchoolClass(schoolClass);

        List<SubjectAggregate> aggregates = new ArrayList<>();
        for (Student student : students) {
            List<Score> scores = scoreRepository.findByStudentAndTerm(student, term);
            if (scores.isEmpty()) {
                continue;
            }
            int totalScore = 0;
            for (Score score : scores) {
                totalScore += score.getTotal() == null ? 0 : score.getTotal();
            }
            int subjectCount = scores.size();
            double average = roundOne(totalScore / (double) subjectCount);
            aggregates.add(new SubjectAggregate(student, subjectCount, totalScore, average));
        }

        aggregates.sort(Comparator.comparingDouble(SubjectAggregate::average).reversed());
        int classSize = aggregates.size();

        int rank = 0;
        Double previousAverage = null;
        int position = 0;
        List<TermResult> results = new ArrayList<>();
        for (SubjectAggregate aggregate : aggregates) {
            rank++;
            if (previousAverage == null || Double.compare(aggregate.average(), previousAverage) != 0) {
                position = rank;
            }
            previousAverage = aggregate.average();

            TermResult termResult = termResultRepository.findByStudentAndTerm(aggregate.student(), term)
                    .orElseGet(() -> {
                        TermResult tr = new TermResult();
                        tr.setStudent(aggregate.student());
                        tr.setTerm(term);
                        return tr;
                    });
            termResult.setSubjectCount(aggregate.subjectCount());
            termResult.setTotalScore(aggregate.totalScore());
            termResult.setAverage(aggregate.average());
            termResult.setPosition(position);
            termResult.setClassSize(classSize);
            termResult.setComputedAt(LocalDateTime.now());
            termResultRepository.save(termResult);
            results.add(termResult);
        }
        return results;
    }

    public AnnualSummary thirdTermAnnual(Student student) {
        List<TermResult> termResults = termResultRepository.findByStudent(student);
        Double first = null;
        Double second = null;
        Double third = null;
        for (TermResult tr : termResults) {
            if (tr.getTerm() == null || tr.getTerm().getName() == null) {
                continue;
            }
            TermName name = tr.getTerm().getName();
            switch (name) {
                case FIRST_TERM -> first = tr.getAverage();
                case SECOND_TERM -> second = tr.getAverage();
                case THIRD_TERM -> third = tr.getAverage();
            }
        }
        double sum = 0.0;
        int count = 0;
        if (first != null) {
            sum += first;
            count++;
        }
        if (second != null) {
            sum += second;
            count++;
        }
        if (third != null) {
            sum += third;
            count++;
        }
        double annualAverage = count == 0 ? 0.0 : roundOne(sum / count);
        boolean promotionReady = annualAverage >= 40.0;
        return new AnnualSummary(student.getId(), first, second, third, annualAverage, promotionReady);
    }

    private static double roundOne(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private record SubjectAggregate(Student student, int subjectCount, int totalScore, double average) {
    }
}
