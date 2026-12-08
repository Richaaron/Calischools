package com.calischools.results.web.dto;

public record AdminStatsDto(
        long classes,
        long subjects,
        long teachers,
        long students,
        long sessions,
        long terms,
        String currentSession,
        String currentTerm) {
}
