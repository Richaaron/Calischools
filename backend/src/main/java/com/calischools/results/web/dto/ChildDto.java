package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.SchoolSection;

import java.util.UUID;

public record ChildDto(
        UUID id,
        String admissionNumber,
        String firstName,
        String lastName,
        SchoolSection schoolSection,
        UUID schoolClassId,
        String schoolClassName) {
}
