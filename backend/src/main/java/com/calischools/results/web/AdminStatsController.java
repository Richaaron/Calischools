package com.calischools.results.web;

import com.calischools.results.domain.AcademicSession;
import com.calischools.results.domain.enums.TermName;
import com.calischools.results.repository.AcademicSessionRepository;
import com.calischools.results.repository.SchoolClassRepository;
import com.calischools.results.repository.StudentRepository;
import com.calischools.results.repository.SubjectRepository;
import com.calischools.results.repository.TeacherRepository;
import com.calischools.results.repository.TermRepository;
import com.calischools.results.web.dto.AdminStatsDto;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminStatsController {

    private final SchoolClassRepository schoolClassRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final TermRepository termRepository;

    public AdminStatsController(SchoolClassRepository schoolClassRepository,
                                SubjectRepository subjectRepository,
                                TeacherRepository teacherRepository,
                                StudentRepository studentRepository,
                                AcademicSessionRepository academicSessionRepository,
                                TermRepository termRepository) {
        this.schoolClassRepository = schoolClassRepository;
        this.subjectRepository = subjectRepository;
        this.teacherRepository = teacherRepository;
        this.studentRepository = studentRepository;
        this.academicSessionRepository = academicSessionRepository;
        this.termRepository = termRepository;
    }

    @GetMapping("/stats")
    @Transactional(readOnly = true)
    public AdminStatsDto stats() {
        String currentSession = academicSessionRepository.findByCurrentTrue().stream()
                .findFirst()
                .map(AcademicSession::getName)
                .orElse(null);
        String currentTerm = termRepository.findByCurrentTrue().stream()
                .findFirst()
                .map(term -> prettify(term.getName()))
                .orElse(null);
        return new AdminStatsDto(
                schoolClassRepository.count(),
                subjectRepository.count(),
                teacherRepository.count(),
                studentRepository.count(),
                academicSessionRepository.count(),
                termRepository.count(),
                currentSession,
                currentTerm);
    }

    private String prettify(TermName name) {
        StringBuilder builder = new StringBuilder();
        for (String part : name.name().toLowerCase().split("_")) {
            if (part.isEmpty()) {
                continue;
            }
            if (!builder.isEmpty()) {
                builder.append(' ');
            }
            builder.append(Character.toUpperCase(part.charAt(0))).append(part.substring(1));
        }
        return builder.toString();
    }
}
