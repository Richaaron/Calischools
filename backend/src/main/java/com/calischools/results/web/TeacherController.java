package com.calischools.results.web;

import com.calischools.results.domain.ClassSubject;
import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Score;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.Teacher;
import com.calischools.results.domain.Term;
import com.calischools.results.domain.TermResult;
import com.calischools.results.domain.embed.AffectiveRatings;
import com.calischools.results.domain.embed.PsychomotorRatings;
import com.calischools.results.exception.NotFoundException;
import com.calischools.results.repository.ClassSubjectRepository;
import com.calischools.results.repository.SchoolClassRepository;
import com.calischools.results.repository.ScoreRepository;
import com.calischools.results.repository.StudentRepository;
import com.calischools.results.repository.TeacherRepository;
import com.calischools.results.repository.TermRepository;
import com.calischools.results.repository.TermResultRepository;
import com.calischools.results.security.SecurityUtils;
import com.calischools.results.security.UserPrincipal;
import com.calischools.results.service.GradeInfo;
import com.calischools.results.service.Mapper;
import com.calischools.results.service.ScoringService;
import com.calischools.results.web.dto.AffectiveDto;
import com.calischools.results.web.dto.ClassDto;
import com.calischools.results.web.dto.ClassSubjectDto;
import com.calischools.results.web.dto.ClassTermRequest;
import com.calischools.results.web.dto.FormClassRowDto;
import com.calischools.results.web.dto.PsychomotorDto;
import com.calischools.results.web.dto.ResultRowDto;
import com.calischools.results.web.dto.ScoreSheetDto;
import com.calischools.results.web.dto.ScoreSheetRowDto;
import com.calischools.results.web.dto.ScoreSheetSubmitRequest;
import com.calischools.results.web.dto.ScoreSheetSubmitRow;
import com.calischools.results.web.dto.TeacherDto;
import com.calischools.results.web.dto.TermResultRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/teacher")
public class TeacherController {

    private final TeacherRepository teacherRepository;
    private final ClassSubjectRepository classSubjectRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final StudentRepository studentRepository;
    private final TermRepository termRepository;
    private final ScoreRepository scoreRepository;
    private final TermResultRepository termResultRepository;
    private final ScoringService scoringService;

    public TeacherController(TeacherRepository teacherRepository,
                             ClassSubjectRepository classSubjectRepository,
                             SchoolClassRepository schoolClassRepository,
                             StudentRepository studentRepository,
                             TermRepository termRepository,
                             ScoreRepository scoreRepository,
                             TermResultRepository termResultRepository,
                             ScoringService scoringService) {
        this.teacherRepository = teacherRepository;
        this.classSubjectRepository = classSubjectRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.studentRepository = studentRepository;
        this.termRepository = termRepository;
        this.scoreRepository = scoreRepository;
        this.termResultRepository = termResultRepository;
        this.scoringService = scoringService;
    }

    private Teacher currentTeacher() {
        UserPrincipal principal = SecurityUtils.currentPrincipal();
        return teacherRepository.findByUser_Id(principal.getUser().getId())
                .orElseThrow(() -> new NotFoundException("Teacher profile not found"));
    }

    @GetMapping("/profile")
    public TeacherDto profile() {
        return Mapper.teacherDto(currentTeacher());
    }

    @GetMapping("/classes")
    public List<ClassDto> classes() {
        Teacher teacher = currentTeacher();
        Map<UUID, SchoolClass> classes = new LinkedHashMap<>();
        for (ClassSubject cs : classSubjectRepository.findByTeacher_Id(teacher.getId())) {
            classes.put(cs.getSchoolClass().getId(), cs.getSchoolClass());
        }
        return classes.values().stream().map(Mapper::classDto).toList();
    }

    @GetMapping("/class-subjects")
    public List<ClassSubjectDto> classSubjects(@RequestParam UUID classId) {
        Teacher teacher = currentTeacher();
        return classSubjectRepository.findByTeacher_Id(teacher.getId()).stream()
                .filter(cs -> cs.getSchoolClass().getId().equals(classId))
                .map(Mapper::classSubjectDto)
                .toList();
    }

    @GetMapping("/score-sheet")
    public ScoreSheetDto scoreSheet(@RequestParam UUID classSubjectId, @RequestParam UUID termId) {
        ClassSubject classSubject = classSubjectRepository.findById(classSubjectId)
                .orElseThrow(() -> new NotFoundException("Class subject not found"));
        Term term = termRepository.findById(termId)
                .orElseThrow(() -> new NotFoundException("Term not found"));
        return buildSheet(classSubject, term);
    }

    @PostMapping("/score-sheet")
    @Transactional
    public ScoreSheetDto saveScoreSheet(@Valid @RequestBody ScoreSheetSubmitRequest request) {
        ClassSubject classSubject = classSubjectRepository.findById(request.classSubjectId())
                .orElseThrow(() -> new NotFoundException("Class subject not found"));
        Term term = termRepository.findById(request.termId())
                .orElseThrow(() -> new NotFoundException("Term not found"));
        if (request.rows() != null) {
            for (ScoreSheetSubmitRow row : request.rows()) {
                Student student = studentRepository.findById(row.studentId())
                        .orElseThrow(() -> new NotFoundException("Student not found"));
                int total = scoringService.computeTotal(row.firstCa(), row.secondCa(), row.exam());
                GradeInfo grade = scoringService.gradeFor(classSubject.getSchoolClass().getSchoolSection(), total);
                Score score = scoreRepository
                        .findByStudent_IdAndClassSubject_IdAndTerm_Id(student.getId(), classSubject.getId(), term.getId())
                        .orElseGet(() -> {
                            Score s = new Score();
                            s.setStudent(student);
                            s.setClassSubject(classSubject);
                            s.setTerm(term);
                            return s;
                        });
                score.setFirstCa(row.firstCa());
                score.setSecondCa(row.secondCa());
                score.setExam(row.exam());
                score.setTotal(total);
                score.setGrade(grade.grade());
                score.setRemark(grade.remark());
                scoreRepository.save(score);
            }
        }
        return buildSheet(classSubject, term);
    }

    private ScoreSheetDto buildSheet(ClassSubject classSubject, Term term) {
        List<Student> students = studentRepository.findBySchoolClass(classSubject.getSchoolClass());
        List<ScoreSheetRowDto> rows = new ArrayList<>();
        for (Student student : students) {
            Score score = scoreRepository
                    .findByStudent_IdAndClassSubject_IdAndTerm_Id(student.getId(), classSubject.getId(), term.getId())
                    .orElse(null);
            rows.add(new ScoreSheetRowDto(
                    student.getId(),
                    student.getAdmissionNumber(),
                    fullName(student),
                    score == null ? null : score.getFirstCa(),
                    score == null ? null : score.getSecondCa(),
                    score == null ? null : score.getExam(),
                    score == null ? null : score.getTotal(),
                    score == null ? null : score.getGrade()));
        }
        return new ScoreSheetDto(
                classSubject.getId(),
                classSubject.getSubject().getName(),
                classSubject.getSchoolClass().getName(),
                term.getId(),
                term.getName() != null ? term.getName().name() : null,
                ScoringService.MAX_FIRST_CA,
                ScoringService.MAX_SECOND_CA,
                ScoringService.MAX_EXAM,
                rows);
    }

    @GetMapping("/form-class")
    public List<FormClassRowDto> formClass(@RequestParam(required = false) UUID classId,
                                           @RequestParam UUID termId) {
        Teacher teacher = currentTeacher();
        Term term = termRepository.findById(termId)
                .orElseThrow(() -> new NotFoundException("Term not found"));

        SchoolClass schoolClass = null;
        List<ClassSubject> mySubjects = classSubjectRepository.findByTeacher_Id(teacher.getId());
        if (classId != null) {
            boolean accessible = mySubjects.stream().anyMatch(cs -> cs.getSchoolClass().getId().equals(classId));
            if (accessible) {
                schoolClass = schoolClassRepository.findById(classId).orElse(null);
            }
        }
        if (schoolClass == null && !mySubjects.isEmpty()) {
            schoolClass = mySubjects.get(0).getSchoolClass();
        }
        if (schoolClass == null) {
            return List.of();
        }

        List<FormClassRowDto> rows = new ArrayList<>();
        for (Student student : studentRepository.findBySchoolClass(schoolClass)) {
            TermResult tr = termResultRepository.findByStudentAndTerm(student, term).orElse(null);
            rows.add(new FormClassRowDto(
                    student.getId(),
                    student.getAdmissionNumber(),
                    fullName(student),
                    tr == null || tr.getSubjectCount() == null ? 0 : tr.getSubjectCount(),
                    tr == null || tr.getTotalScore() == null ? 0 : tr.getTotalScore(),
                    tr == null || tr.getAverage() == null ? 0.0 : tr.getAverage(),
                    tr == null ? null : tr.getPosition(),
                    tr == null ? null : tr.getClassSize(),
                    toAffectiveDto(tr == null ? null : tr.getAffective()),
                    toPsychomotorDto(tr == null ? null : tr.getPsychomotor()),
                    tr == null ? null : tr.getClassTeacherRemark(),
                    tr == null ? null : tr.getPrincipalRemark()));
        }
        return rows;
    }

    @PostMapping("/term-result")
    @Transactional
    public FormClassRowDto saveTermResult(@Valid @RequestBody TermResultRequest request) {
        Student student = studentRepository.findById(request.studentId())
                .orElseThrow(() -> new NotFoundException("Student not found"));
        Term term = termRepository.findById(request.termId())
                .orElseThrow(() -> new NotFoundException("Term not found"));

        TermResult termResult = termResultRepository.findByStudentAndTerm(student, term)
                .orElseGet(() -> {
                    TermResult tr = new TermResult();
                    tr.setStudent(student);
                    tr.setTerm(term);
                    return tr;
                });
        if (request.affective() != null) {
            AffectiveRatings ratings = termResult.getAffective() == null ? new AffectiveRatings() : termResult.getAffective();
            ratings.setPunctuality(request.affective().punctuality());
            ratings.setNeatness(request.affective().neatness());
            ratings.setHonesty(request.affective().honesty());
            ratings.setPoliteness(request.affective().politeness());
            ratings.setParticipation(request.affective().participation());
            termResult.setAffective(ratings);
        }
        if (request.psychomotor() != null) {
            PsychomotorRatings ratings = termResult.getPsychomotor() == null ? new PsychomotorRatings() : termResult.getPsychomotor();
            ratings.setHandwriting(request.psychomotor().handwriting());
            ratings.setSports(request.psychomotor().sports());
            ratings.setDrawing(request.psychomotor().drawing());
            ratings.setHandlingTools(request.psychomotor().handlingTools());
            termResult.setPsychomotor(ratings);
        }
        if (request.classTeacherRemark() != null) {
            termResult.setClassTeacherRemark(request.classTeacherRemark());
        }
        termResult.setPublished(false);
        termResultRepository.save(termResult);

        scoringService.computeTermResults(student.getSchoolClass(), term);

        TermResult updated = termResultRepository.findByStudentAndTerm(student, term).orElse(termResult);
        return new FormClassRowDto(
                student.getId(),
                student.getAdmissionNumber(),
                fullName(student),
                updated.getSubjectCount() == null ? 0 : updated.getSubjectCount(),
                updated.getTotalScore() == null ? 0 : updated.getTotalScore(),
                updated.getAverage() == null ? 0.0 : updated.getAverage(),
                updated.getPosition(),
                updated.getClassSize(),
                toAffectiveDto(updated.getAffective()),
                toPsychomotorDto(updated.getPsychomotor()),
                updated.getClassTeacherRemark(),
                updated.getPrincipalRemark());
    }

    @PostMapping("/results/recompute")
    public ResponseEntity<List<ResultRowDto>> recompute(@Valid @RequestBody ClassTermRequest request) {
        SchoolClass schoolClass = schoolClassRepository.findById(request.classId())
                .orElseThrow(() -> new NotFoundException("Class not found"));
        Term term = termRepository.findById(request.termId())
                .orElseThrow(() -> new NotFoundException("Term not found"));
        List<ResultRowDto> rows = scoringService.computeTermResults(schoolClass, term).stream()
                .map(tr -> new ResultRowDto(
                        tr.getStudent().getId(),
                        tr.getStudent().getAdmissionNumber(),
                        fullName(tr.getStudent()),
                        tr.getSubjectCount() == null ? 0 : tr.getSubjectCount(),
                        tr.getTotalScore() == null ? 0 : tr.getTotalScore(),
                        tr.getAverage() == null ? 0.0 : tr.getAverage(),
                        tr.getPosition(),
                        tr.getClassSize(),
                        tr.isPublished(),
                        tr.getClassTeacherRemark(),
                        tr.getPrincipalRemark()))
                .toList();
        return ResponseEntity.ok(rows);
    }

    private String fullName(Student student) {
        return ((student.getFirstName() == null ? "" : student.getFirstName())
                + (student.getLastName() == null ? "" : " " + student.getLastName())).trim();
    }

    private AffectiveDto toAffectiveDto(AffectiveRatings ratings) {
        if (ratings == null) {
            return new AffectiveDto(null, null, null, null, null);
        }
        return new AffectiveDto(ratings.getPunctuality(), ratings.getNeatness(), ratings.getHonesty(),
                ratings.getPoliteness(), ratings.getParticipation());
    }

    private PsychomotorDto toPsychomotorDto(PsychomotorRatings ratings) {
        if (ratings == null) {
            return new PsychomotorDto(null, null, null, null);
        }
        return new PsychomotorDto(ratings.getHandwriting(), ratings.getSports(), ratings.getDrawing(),
                ratings.getHandlingTools());
    }
}
