package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.SchoolSection;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record GradingScaleUpdateRequest(
        @NotNull SchoolSection schoolSection,
        @NotBlank String grade,
        @NotNull Integer minScore,
        @NotNull Integer maxScore,
        String remark,
        @NotNull Integer orderIndex) {
}
