package com.calischools.results.web.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ParentInfoRequest(
        @NotBlank String firstName,
        String lastName,
        @Email String email,
        String phone,
        String relationship) {
}
