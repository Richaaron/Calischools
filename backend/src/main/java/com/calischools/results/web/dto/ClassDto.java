package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.SchoolSection;

import java.util.UUID;

public record ClassDto(
        UUID id,
        String name,
        SchoolSection schoolSection,
        int level,
        UUID formTeacherId,
        String formTeacherName) {
}
