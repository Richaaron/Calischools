package com.calischools.results.web.dto;

import jakarta.validation.constraints.NotBlank;

public record ProfileUpdateRequest(
        @NotBlank String displayName,
        String firstName,
        String lastName,
        String phone) {
}
