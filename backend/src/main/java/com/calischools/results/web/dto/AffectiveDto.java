package com.calischools.results.web.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

public record AffectiveDto(
        Integer punctuality,
        Integer neatness,
        Integer honesty,
        @JsonAlias("politness") Integer politeness,
        Integer participation) {
}
