package com.calischools.results.web.dto;

import jakarta.validation.constraints.NotBlank;

public record LinkParentRequest(@NotBlank String email) {
}
