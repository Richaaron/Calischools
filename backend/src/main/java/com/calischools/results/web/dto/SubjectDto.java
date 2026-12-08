package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.Department;
import com.calischools.results.domain.enums.SchoolSection;

import java.util.UUID;

public record SubjectDto(
        UUID id,
        String code,
        String name,
        SchoolSection schoolSection,
        Department department,
        boolean core) {
}
