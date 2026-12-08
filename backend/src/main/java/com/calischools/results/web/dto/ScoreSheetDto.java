package com.calischools.results.web.dto;

import java.util.List;
import java.util.UUID;

public record ScoreSheetDto(
        UUID classSubjectId,
        String subjectName,
        String className,
        UUID termId,
        String termName,
        int maxFirstCa,
        int maxSecondCa,
        int maxExam,
        List<ScoreSheetRowDto> rows) {
}
