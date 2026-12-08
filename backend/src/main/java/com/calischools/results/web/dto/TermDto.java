package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.TermName;

import java.time.LocalDate;
import java.util.UUID;

public record TermDto(
        UUID id,
        UUID academicSessionId,
        String academicSessionName,
        TermName name,
        LocalDate startDate,
        LocalDate endDate,
        boolean current) {
}
