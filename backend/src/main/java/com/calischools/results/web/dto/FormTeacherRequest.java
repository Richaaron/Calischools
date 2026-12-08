package com.calischools.results.web.dto;

import java.util.UUID;

/**
 * Request to set (or clear, when {@code teacherId} is null) the form teacher of a class.
 */
public record FormTeacherRequest(UUID teacherId) {
}
