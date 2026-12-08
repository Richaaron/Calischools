package com.calischools.results.web.dto;

import java.util.UUID;

public record TeacherCreatedDto(
        UUID id,
        UUID userId,
        String firstName,
        String lastName,
        String email,
        String phone,
        String staffId,
        String temporaryPassword) {
}
