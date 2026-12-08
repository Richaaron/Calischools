package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.Gender;
import com.calischools.results.domain.enums.SchoolSection;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record StudentDto(
        UUID id,
        String admissionNumber,
        String firstName,
        String lastName,
        Gender gender,
        LocalDate dateOfBirth,
        SchoolSection schoolSection,
        UUID schoolClassId,
        String schoolClassName,
        List<ParentViewDto> parents,
        Boolean parentAccountCreated,
        String temporaryPassword) {
}
