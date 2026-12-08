package com.calischools.results.web.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.UUID;

public record ScoreSheetSubmitRequest(
        @NotNull UUID classSubjectId,
        @NotNull UUID termId,
        List<ScoreSheetSubmitRow> rows) {
}
