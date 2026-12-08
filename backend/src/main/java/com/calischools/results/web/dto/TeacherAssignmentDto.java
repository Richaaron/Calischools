package com.calischools.results.web.dto;

import java.util.List;
import java.util.UUID;

/**
 * A summary of a teacher's assignments, used by the admin UI to show whether a
 * teacher acts as a form (class) teacher, a subject teacher, or both.
 */
public record TeacherAssignmentDto(
        UUID teacherId,
        List<String> formClasses,
        List<String> subjectClasses) {
}
