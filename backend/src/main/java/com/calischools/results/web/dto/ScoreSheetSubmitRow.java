package com.calischools.results.web.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record ScoreSheetSubmitRow(
        @NotNull UUID studentId,
        Integer firstCa,
        Integer secondCa,
        Integer exam) {
}
