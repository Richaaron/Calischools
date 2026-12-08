package com.calischools.results.web.dto;

public record ProfileDto(
        String role,
        String username,
        String displayName,
        String firstName,
        String lastName,
        String email,
        String phone) {
}
