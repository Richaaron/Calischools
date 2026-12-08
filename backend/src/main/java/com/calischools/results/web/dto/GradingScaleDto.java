package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.SchoolSection;

import java.util.UUID;

public record GradingScaleDto(
        UUID id,
        SchoolSection schoolSection,
        String grade,
        int minScore,
        int maxScore,
        String remark,
        int orderIndex) {
}
