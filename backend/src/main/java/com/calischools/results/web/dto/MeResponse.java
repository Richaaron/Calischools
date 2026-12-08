package com.calischools.results.web.dto;

public record MeResponse(
        String username,
        String role,
        String displayName,
        boolean mustChangePassword,
        String profileId) {
}
