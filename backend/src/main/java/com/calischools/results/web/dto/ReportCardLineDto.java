package com.calischools.results.web.dto;

import java.util.UUID;

public record ReportCardLineDto(
        UUID subjectId,
        String subjectCode,
        String subjectName,
        Integer firstCa,
        Integer secondCa,
        Integer exam,
        Integer total,
        String grade,
        String remark,
        Integer subjectPosition,
        Double classAverage,
        Integer highest,
        Integer lowest) {
}
