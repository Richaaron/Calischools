package com.calischools.results.web;

import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.Term;
import com.calischools.results.domain.TermResult;
import com.calischools.results.exception.NotFoundException;
import com.calischools.results.repository.SchoolClassRepository;
import com.calischools.results.repository.StudentRepository;
import com.calischools.results.repository.TermRepository;
import com.calischools.results.repository.TermResultRepository;
import com.calischools.results.service.ReportCardService;
import com.calischools.results.service.ScoringService;
import com.calischools.results.web.dto.ClassTermRequest;
import com.calischools.results.web.dto.PrincipalRemarkRequest;
import com.calischools.results.web.dto.ReportCardDto;
import com.calischools.results.web.dto.ResultRowDto;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
public class AdminResultsController {

    private final SchoolClassRepository schoolClassRepository;
    private final TermRepository termRepository;
    private final StudentRepository studentRepository;
    private final TermResultRepository termResultRepository;
    private final ScoringService scoringService;
    private final ReportCardService reportCardService;

    public AdminResultsController(SchoolClassRepository schoolClassRepository,
                                  TermRepository termRepository,
                                  StudentRepository studentRepository,
                                  TermResultRepository termResultRepository,
                                  ScoringService scoringService,
                                  ReportCardService reportCardService) {
        this.schoolClassRepository = schoolClassRepository;
        this.termRepository = termRepository;
        this.studentRepository = studentRepository;
        this.termResultRepository = termResultRepository;
        this.scoringService = scoringService;
        this.reportCardService = reportCardService;
    }

    @GetMapping("/results")
    public List<ResultRowDto> results(@RequestParam UUID classId, @RequestParam UUID termId) {
        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new NotFoundException("Class not found"));
        Term term = termRepository.findById(termId)
                .orElseThrow(() -> new NotFoundException("Term not found"));
        return scoringService.computeTermResults(schoolClass, term).stream().map(this::toRow).toList();
    }

    @PostMapping("/results/publish")
    public ResponseEntity<Void> publish(@Valid @RequestBody ClassTermRequest request) {
        setPublished(request.classId(), request.termId(), true);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/results/unpublish")
    public ResponseEntity<Void> unpublish(@Valid @RequestBody ClassTermRequest request) {
        setPublished(request.classId(), request.termId(), false);
        return ResponseEntity.noContent().build();
    }

    private void setPublished(UUID classId, UUID termId, boolean published) {
        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new NotFoundException("Class not found"));
        Term term = termRepository.findById(termId)
                .orElseThrow(() -> new NotFoundException("Term not found"));
        for (Student student : studentRepository.findBySchoolClass(schoolClass)) {
            termResultRepository.findByStudentAndTerm(student, term).ifPresent(tr -> {
                tr.setPublished(published);
                termResultRepository.save(tr);
            });
        }
    }

    @PostMapping("/results/principal-remark")
    @Transactional
    public ResultRowDto savePrincipalRemark(@Valid @RequestBody PrincipalRemarkRequest request) {
        Student student = studentRepository.findById(request.studentId())
                .orElseThrow(() -> new NotFoundException("Student not found"));
        Term term = termRepository.findById(request.termId())
                .orElseThrow(() -> new NotFoundException("Term not found"));
        TermResult termResult = termResultRepository.findByStudentAndTerm(student, term)
                .orElseGet(() -> {
                    TermResult tr = new TermResult();
                    tr.setStudent(student);
                    tr.setTerm(term);
                    tr.setPublished(false);
                    return tr;
                });
        termResult.setPrincipalRemark(request.principalRemark());
        termResultRepository.save(termResult);
        return toRow(termResult);
    }

    @GetMapping("/students/{id}/report-card")
    public ReportCardDto reportCard(@PathVariable UUID id, @RequestParam UUID termId) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        Term term = termRepository.findById(termId)
                .orElseThrow(() -> new NotFoundException("Term not found"));
        return reportCardService.buildReportCard(student, term, true);
    }

    @GetMapping("/students/{id}/report-card/pdf")
    public ResponseEntity<byte[]> reportCardPdf(@PathVariable UUID id, @RequestParam UUID termId) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        Term term = termRepository.findById(termId)
                .orElseThrow(() -> new NotFoundException("Term not found"));
        ReportCardDto dto = reportCardService.buildReportCard(student, term, true);
        byte[] pdf = reportCardService.generatePdf(dto);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=report-card.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    private ResultRowDto toRow(TermResult tr) {
        Student student = tr.getStudent();
        return new ResultRowDto(
                student.getId(),
                student.getAdmissionNumber(),
                ((student.getFirstName() == null ? "" : student.getFirstName())
                        + (student.getLastName() == null ? "" : " " + student.getLastName())).trim(),
                tr.getSubjectCount() == null ? 0 : tr.getSubjectCount(),
                tr.getTotalScore() == null ? 0 : tr.getTotalScore(),
                tr.getAverage() == null ? 0.0 : tr.getAverage(),
                tr.getPosition(),
                tr.getClassSize(),
                tr.isPublished(),
                tr.getClassTeacherRemark(),
                tr.getPrincipalRemark());
    }
}
