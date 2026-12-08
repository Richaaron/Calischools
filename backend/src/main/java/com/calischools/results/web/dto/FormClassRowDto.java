package com.calischools.results.web.dto;

import java.util.UUID;

public record FormClassRowDto(
        UUID studentId,
        String admissionNumber,
        String studentName,
        int subjectCount,
        int totalScore,
        double average,
        Integer position,
        Integer classSize,
        AffectiveDto affective,
        PsychomotorDto psychomotor,
        String classTeacherRemark,
        String principalRemark) {
}
