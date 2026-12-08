package com.calischools.results.web.dto;

import java.util.UUID;

public record ClassSubjectDto(
        UUID id,
        UUID schoolClassId,
        String schoolClassName,
        UUID subjectId,
        String subjectCode,
        String subjectName,
        UUID teacherId,
        String teacherName) {
}
