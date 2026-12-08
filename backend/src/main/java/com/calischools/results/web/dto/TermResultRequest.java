package com.calischools.results.web.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record TermResultRequest(
        @NotNull UUID studentId,
        @NotNull UUID termId,
        AffectiveDto affective,
        PsychomotorDto psychomotor,
        String classTeacherRemark) {
}
