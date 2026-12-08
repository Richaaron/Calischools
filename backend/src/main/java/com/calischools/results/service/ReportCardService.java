package com.calischools.results.service;

import com.calischools.results.domain.Score;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.Term;
import com.calischools.results.domain.TermResult;
import com.calischools.results.domain.embed.AffectiveRatings;
import com.calischools.results.domain.embed.PsychomotorRatings;
import com.calischools.results.exception.NotFoundException;
import com.calischools.results.repository.ScoreRepository;
import com.calischools.results.repository.TermResultRepository;
import com.calischools.results.web.dto.AffectiveDto;
import com.calischools.results.web.dto.PsychomotorDto;
import com.calischools.results.web.dto.ReportCardDto;
import com.calischools.results.web.dto.ReportCardLineDto;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class ReportCardService {

    private final TermResultRepository termResultRepository;
    private final ScoreRepository scoreRepository;

    @Value("${app.school.name}")
    private String schoolName;

    public ReportCardService(TermResultRepository termResultRepository, ScoreRepository scoreRepository) {
        this.termResultRepository = termResultRepository;
        this.scoreRepository = scoreRepository;
    }

    public ReportCardDto buildReportCard(Student student, Term term, boolean includeUnpublished) {
        TermResult termResult = termResultRepository.findByStudentAndTerm(student, term)
                .orElseThrow(() -> new NotFoundException("No result found for this student and term"));
        if (!termResult.isPublished() && !includeUnpublished) {
            throw new NotFoundException("Report card has not been published");
        }

        List<Score> scores = scoreRepository.findByStudentAndTerm(student, term);
        List<ReportCardLineDto> lines = new ArrayList<>();
        for (Score score : scores) {
            SubjectStats stats = subjectStats(score);
            lines.add(new ReportCardLineDto(
                    score.getClassSubject().getSubject().getId(),
                    score.getClassSubject().getSubject().getCode(),
                    score.getClassSubject().getSubject().getName(),
                    score.getFirstCa(),
                    score.getSecondCa(),
                    score.getExam(),
                    score.getTotal(),
                    score.getGrade(),
                    score.getRemark(),
                    stats.position(),
                    stats.average(),
                    stats.highest(),
                    stats.lowest()));
        }
        lines.sort(Comparator.comparing(ReportCardLineDto::subjectName, Comparator.nullsLast(String::compareTo)));

        return new ReportCardDto(
                schoolName,
                student.getId(),
                fullName(student.getFirstName(), student.getLastName()),
                student.getAdmissionNumber(),
                student.getSchoolClass() != null ? student.getSchoolClass().getName() : null,
                student.getSchoolSection(),
                term.getAcademicSession() != null ? term.getAcademicSession().getName() : null,
                term.getName() != null ? term.getName().name() : null,
                term.getId(),
                lines,
                termResult.getSubjectCount() == null ? 0 : termResult.getSubjectCount(),
                termResult.getTotalScore() == null ? 0 : termResult.getTotalScore(),
                termResult.getAverage() == null ? 0.0 : termResult.getAverage(),
                termResult.getPosition(),
                termResult.getClassSize(),
                toAffectiveDto(termResult.getAffective()),
                toPsychomotorDto(termResult.getPsychomotor()),
                termResult.getClassTeacherRemark(),
                termResult.getPrincipalRemark(),
                termResult.isPublished());
    }

    private SubjectStats subjectStats(Score score) {
        List<Score> classScores = scoreRepository.findByClassSubjectAndTerm(score.getClassSubject(), score.getTerm());
        int highest = Integer.MIN_VALUE;
        int lowest = Integer.MAX_VALUE;
        int sum = 0;
        int count = 0;
        for (Score s : classScores) {
            int total = s.getTotal() == null ? 0 : s.getTotal();
            highest = Math.max(highest, total);
            lowest = Math.min(lowest, total);
            sum += total;
            count++;
        }
        if (count == 0) {
            highest = 0;
            lowest = 0;
        }
        double average = count == 0 ? 0.0 : Math.round((sum / (double) count) * 10.0) / 10.0;

        List<Score> sorted = new ArrayList<>(classScores);
        sorted.sort(Comparator.comparingInt((Score s) -> s.getTotal() == null ? 0 : s.getTotal()).reversed());
        int myTotal = score.getTotal() == null ? 0 : score.getTotal();
        int position = 0;
        int rank = 0;
        Integer previousTotal = null;
        for (Score s : sorted) {
            rank++;
            int total = s.getTotal() == null ? 0 : s.getTotal();
            if (previousTotal == null || total != previousTotal) {
                position = rank;
            }
            if (s.getId().equals(score.getId())) {
                break;
            }
            previousTotal = total;
        }
        return new SubjectStats(position == 0 ? null : position, average, highest, lowest);
    }

    public byte[] generatePdf(ReportCardDto dto) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12);
            Font normal = FontFactory.getFont(FontFactory.HELVETICA, 10);
            Font bold = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);

            Paragraph title = new Paragraph(dto.schoolName(), titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            Paragraph subtitle = new Paragraph("Terminal Report Card", subFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            document.add(subtitle);
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Student: " + nullSafe(dto.studentName()), normal));
            document.add(new Paragraph("Admission No: " + nullSafe(dto.admissionNumber()), normal));
            document.add(new Paragraph("Class: " + nullSafe(dto.className()) + "   Section: "
                    + (dto.schoolSection() != null ? dto.schoolSection().name() : ""), normal));
            document.add(new Paragraph("Session: " + nullSafe(dto.sessionName()) + "   Term: " + nullSafe(dto.termName()), normal));
            document.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(new float[]{4f, 1.2f, 1.2f, 1.2f, 1.2f, 1.2f, 3f});
            table.setWidthPercentage(100);
            String[] headers = {"Subject", "1st CA", "2nd CA", "Exam", "Total", "Grade", "Remark"};
            for (String header : headers) {
                PdfPCell cell = new PdfPCell(new Paragraph(header, bold));
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(cell);
            }
            for (ReportCardLineDto line : dto.lines()) {
                table.addCell(new Paragraph(nullSafe(line.subjectName()), normal));
                table.addCell(centerCell(line.firstCa(), normal));
                table.addCell(centerCell(line.secondCa(), normal));
                table.addCell(centerCell(line.exam(), normal));
                table.addCell(centerCell(line.total(), normal));
                table.addCell(new Paragraph(nullSafe(line.grade()), normal));
                table.addCell(new Paragraph(nullSafe(line.remark()), normal));
            }
            document.add(table);
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Total Score: " + dto.totalScore()
                    + "   Average: " + dto.average()
                    + "   Position: " + nullSafe(dto.position()) + " out of " + nullSafe(dto.classSize()), bold));
            document.add(new Paragraph("Subjects: " + dto.subjectCount(), normal));
            document.add(new Paragraph(" "));

            AffectiveDto affective = dto.affective();
            if (affective != null) {
                document.add(new Paragraph("Affective Ratings (1-5): Punctuality " + nullSafe(affective.punctuality())
                        + ", Neatness " + nullSafe(affective.neatness())
                        + ", Honesty " + nullSafe(affective.honesty())
                        + ", Politeness " + nullSafe(affective.politeness())
                        + ", Participation " + nullSafe(affective.participation()), normal));
            }
            PsychomotorDto psychomotor = dto.psychomotor();
            if (psychomotor != null) {
                document.add(new Paragraph("Psychomotor Ratings (1-5): Handwriting " + nullSafe(psychomotor.handwriting())
                        + ", Sports " + nullSafe(psychomotor.sports())
                        + ", Drawing " + nullSafe(psychomotor.drawing())
                        + ", Handling Tools " + nullSafe(psychomotor.handlingTools()), normal));
            }
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Class Teacher's Remark: " + nullSafe(dto.classTeacherRemark()), normal));
            document.add(new Paragraph("Principal's Remark: " + nullSafe(dto.principalRemark()), normal));

            document.close();
        } catch (Exception ex) {
            throw new RuntimeException("Failed to generate report card PDF", ex);
        }
        return out.toByteArray();
    }

    private PdfPCell centerCell(Integer value, Font font) {
        PdfPCell cell = new PdfPCell(new Paragraph(value == null ? "" : String.valueOf(value), font));
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        return cell;
    }

    private String nullSafe(Object value) {
        return value == null ? "" : String.valueOf(value);
    }

    private String fullName(String first, String last) {
        return ((first == null ? "" : first) + (last == null ? "" : " " + last)).trim();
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

    private record SubjectStats(Integer position, Double average, Integer highest, Integer lowest) {
    }
}
