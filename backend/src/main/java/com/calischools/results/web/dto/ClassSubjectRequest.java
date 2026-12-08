package com.calischools.results.web.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record ClassSubjectRequest(
        @NotNull UUID schoolClassId,
        @NotNull UUID subjectId,
        UUID teacherId) {
}
