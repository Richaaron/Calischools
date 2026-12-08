package com.calischools.results.web.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record TeacherRequest(
        @NotBlank String firstName,
        String lastName,
        @NotBlank @Email String email,
        String phone,
        @NotBlank String staffId) {
}
