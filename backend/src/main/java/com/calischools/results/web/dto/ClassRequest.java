package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.SchoolSection;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ClassRequest(
        @NotBlank String name,
        @NotNull SchoolSection schoolSection,
        @NotNull Integer level) {
}
