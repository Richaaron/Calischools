package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.Gender;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record StudentRequest(
        @NotBlank String firstName,
        String lastName,
        Gender gender,
        LocalDate dateOfBirth,
        @NotBlank String admissionNumber,
        @NotNull UUID schoolClassId,
        @Valid ParentInfoRequest parent) {
}
