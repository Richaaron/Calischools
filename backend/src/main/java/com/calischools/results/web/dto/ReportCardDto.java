package com.calischools.results.web.dto;

import com.calischools.results.domain.enums.SchoolSection;

import java.util.List;
import java.util.UUID;

public record ReportCardDto(
        String schoolName,
        UUID studentId,
        String studentName,
        String admissionNumber,
        String className,
        SchoolSection schoolSection,
        String sessionName,
        String termName,
        UUID termId,
        List<ReportCardLineDto> lines,
        int subjectCount,
        int totalScore,
        double average,
        Integer position,
        Integer classSize,
        AffectiveDto affective,
        PsychomotorDto psychomotor,
        String classTeacherRemark,
        String principalRemark,
        boolean published) {
}
