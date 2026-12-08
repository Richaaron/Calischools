package com.calischools.results.web.dto;

import java.util.UUID;

public record ResultRowDto(
        UUID studentId,
        String admissionNumber,
        String studentName,
        int subjectCount,
        int totalScore,
        double average,
        Integer position,
        Integer classSize,
        boolean published,
        String classTeacherRemark,
        String principalRemark) {
}
