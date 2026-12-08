package com.calischools.results.web;

import com.calischools.results.domain.Parent;
import com.calischools.results.domain.ParentStudent;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.Term;
import com.calischools.results.exception.NotFoundException;
import com.calischools.results.repository.ParentRepository;
import com.calischools.results.repository.ParentStudentRepository;
import com.calischools.results.repository.StudentRepository;
import com.calischools.results.repository.TermRepository;
import com.calischools.results.security.SecurityUtils;
import com.calischools.results.security.UserPrincipal;
import com.calischools.results.service.Mapper;
import com.calischools.results.service.ReportCardService;
import com.calischools.results.web.dto.ChildDto;
import com.calischools.results.web.dto.ReportCardDto;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/parent")
public class ParentController {

    private final ParentRepository parentRepository;
    private final ParentStudentRepository parentStudentRepository;
    private final StudentRepository studentRepository;
    private final TermRepository termRepository;
    private final ReportCardService reportCardService;

    public ParentController(ParentRepository parentRepository,
                            ParentStudentRepository parentStudentRepository,
                            StudentRepository studentRepository,
                            TermRepository termRepository,
                            ReportCardService reportCardService) {
        this.parentRepository = parentRepository;
        this.parentStudentRepository = parentStudentRepository;
        this.studentRepository = studentRepository;
        this.termRepository = termRepository;
        this.reportCardService = reportCardService;
    }

    private Parent currentParent() {
        UserPrincipal principal = SecurityUtils.currentPrincipal();
        return parentRepository.findByUser_Id(principal.getUser().getId())
                .orElseThrow(() -> new NotFoundException("Parent profile not found"));
    }

    private Student ownedStudent(Parent parent, UUID studentId) {
        ParentStudent link = parentStudentRepository.findByParent_IdAndStudent_Id(parent.getId(), studentId)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        return link.getStudent();
    }

    @GetMapping("/children")
    public List<ChildDto> children() {
        Parent parent = currentParent();
        return parentStudentRepository.findByParent_Id(parent.getId()).stream()
                .map(ParentStudent::getStudent)
                .map(Mapper::childDto)
                .toList();
    }

    @GetMapping("/children/{studentId}/results")
    public ReportCardDto results(@PathVariable UUID studentId, @RequestParam UUID termId) {
        Parent parent = currentParent();
        Student student = ownedStudent(parent, studentId);
        Term term = termRepository.findById(termId)
                .orElseThrow(() -> new NotFoundException("Term not found"));
        return reportCardService.buildReportCard(student, term, false);
    }

    @GetMapping("/children/{studentId}/report-card/pdf")
    public ResponseEntity<byte[]> reportCardPdf(@PathVariable UUID studentId, @RequestParam UUID termId) {
        Parent parent = currentParent();
        Student student = ownedStudent(parent, studentId);
        Term term = termRepository.findById(termId)
                .orElseThrow(() -> new NotFoundException("Term not found"));
        ReportCardDto dto = reportCardService.buildReportCard(student, term, false);
        byte[] pdf = reportCardService.generatePdf(dto);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=report-card.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
