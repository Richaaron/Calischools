package com.calischools.results.web.dto;

public record LoginResponse(
        String token,
        String tokenType,
        String username,
        String role,
        boolean mustChangePassword,
        String displayName,
        String profileId) {
}
