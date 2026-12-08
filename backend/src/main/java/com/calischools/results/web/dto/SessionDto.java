package com.calischools.results.web.dto;

import java.time.LocalDate;
import java.util.UUID;

public record SessionDto(
        UUID id,
        String name,
        LocalDate startDate,
        LocalDate endDate,
        boolean current) {
}
