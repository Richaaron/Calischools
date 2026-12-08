package com.calischools.results.web.dto;

import java.util.UUID;

public record ScoreSheetRowDto(
        UUID studentId,
        String admissionNumber,
        String studentName,
        Integer firstCa,
        Integer secondCa,
        Integer exam,
        Integer total,
        String grade) {
}
