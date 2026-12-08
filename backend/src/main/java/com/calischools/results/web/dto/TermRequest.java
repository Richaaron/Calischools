package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.TermName;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record TermRequest(
        @NotNull UUID academicSessionId,
        @NotNull TermName name,
        LocalDate startDate,
        LocalDate endDate) {
}
