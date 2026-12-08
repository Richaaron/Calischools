package com.calischools.results.web.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record PrincipalRemarkRequest(
        @NotNull UUID studentId,
        @NotNull UUID termId,
        String principalRemark) {
}
