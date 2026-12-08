package com.calischools.results.web.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record SessionRequest(
        @NotBlank String name,
        LocalDate startDate,
        LocalDate endDate) {
}
