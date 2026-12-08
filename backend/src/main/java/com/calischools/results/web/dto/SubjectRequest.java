package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.Department;
import com.calischools.results.domain.enums.SchoolSection;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SubjectRequest(
        @NotBlank String code,
        @NotBlank String name,
        @NotNull SchoolSection schoolSection,
        Department department,
        Boolean core) {
}
