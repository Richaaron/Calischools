package com.calischools.results.web;

import com.calischools.results.domain.AcademicSession;
import com.calischools.results.repository.AcademicSessionRepository;
import com.calischools.results.repository.TermRepository;
import com.calischools.results.service.Mapper;
import com.calischools.results.web.dto.SessionDto;
import com.calischools.results.web.dto.TermDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * Reference data shared by every authenticated role. Teacher and parent portals
 * need sessions and terms to let the user pick a term, but they cannot reach the
 * admin-only catalogue endpoints.
 */
@RestController
@RequestMapping("/api")
public class CommonController {

    private final AcademicSessionRepository academicSessionRepository;
    private final TermRepository termRepository;

    public CommonController(AcademicSessionRepository academicSessionRepository, TermRepository termRepository) {
        this.academicSessionRepository = academicSessionRepository;
        this.termRepository = termRepository;
    }

    @GetMapping("/sessions")
    public List<SessionDto> sessions() {
        return academicSessionRepository.findAllByOrderByNameDesc().stream().map(Mapper::sessionDto).toList();
    }

    @GetMapping("/terms")
    public List<TermDto> terms(@RequestParam(required = false) UUID sessionId) {
        UUID resolved = resolveSessionId(sessionId);
        if (resolved == null) {
            return List.of();
        }
        return termRepository.findByAcademicSession_IdOrderByNameAsc(resolved).stream().map(Mapper::termDto).toList();
    }

    private UUID resolveSessionId(UUID sessionId) {
        if (sessionId != null) {
            return sessionId;
        }
        return academicSessionRepository.findByCurrentTrue().stream()
                .findFirst()
                .or(() -> academicSessionRepository.findAllByOrderByNameDesc().stream().findFirst())
                .map(AcademicSession::getId)
                .orElse(null);
    }
}
