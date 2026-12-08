package com.calischools.results.web.dto;

import java.util.UUID;

public record ParentViewDto(
        UUID id,
        String firstName,
        String lastName,
        String email,
        String phone,
        String relationship) {
}
