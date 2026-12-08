package com.calischools.results.web.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record ClassTermRequest(
        @NotNull UUID classId,
        @NotNull UUID termId) {
}
