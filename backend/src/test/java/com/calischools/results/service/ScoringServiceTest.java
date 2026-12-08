package com.calischools.results.service;

import com.calischools.results.domain.Score;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.enums.SchoolSection;
import com.calischools.results.exception.BusinessException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@ActiveProfiles("test")
class ScoringServiceTest {

    @Autowired
    private ScoringService scoringService;

    @Test
    void totalIsSumOfComponents() {
        assertEquals(100, scoringService.computeTotal(20, 20, 60));
        assertEquals(50, scoringService.computeTotal(10, 15, 25));
        assertEquals(0, scoringService.computeTotal(null, null, null));
    }

    @Test
    void rejectsScoresOverMaximum() {
        assertThrows(BusinessException.class, () -> scoringService.computeTotal(21, 0, 0));
        assertThrows(BusinessException.class, () -> scoringService.computeTotal(0, 21, 0));
        assertThrows(BusinessException.class, () -> scoringService.computeTotal(0, 0, 61));
    }

    @Test
    void gradeBoundariesPerSection() {
        assertEquals("A", scoringService.gradeFor(SchoolSection.PRIMARY, 70).grade());
        assertEquals("B", scoringService.gradeFor(SchoolSection.PRIMARY, 60).grade());
        assertEquals("F", scoringService.gradeFor(SchoolSection.PRIMARY, 39).grade());

        assertEquals("A1", scoringService.gradeFor(SchoolSection.SENIOR_SECONDARY, 75).grade());
        assertEquals("B2", scoringService.gradeFor(SchoolSection.SENIOR_SECONDARY, 70).grade());
        assertEquals("F9", scoringService.gradeFor(SchoolSection.SENIOR_SECONDARY, 30).grade());

        assertEquals("A", scoringService.gradeFor(SchoolSection.NURSERY, 80).grade());
        assertEquals("E", scoringService.gradeFor(SchoolSection.NURSERY, 10).grade());
    }

    @Test
    void positionRankingHandlesTies() {
        UUID a = UUID.randomUUID();
        UUID b = UUID.randomUUID();
        UUID c = UUID.randomUUID();

        Score s1 = score(a, 90);
        Score s2 = score(b, 70);
        Score s3 = score(c, 90);

        Map<UUID, Integer> positions = scoringService.recomputeSubjectPositions(List.of(s1, s2, s3));

        assertEquals(1, positions.get(a));
        assertEquals(3, positions.get(b));
        assertEquals(1, positions.get(c));
    }

    private Score score(UUID studentId, int total) {
        Student student = new Student();
        student.setId(studentId);
        student.setFirstName("Student");
        student.setAdmissionNumber("ADM-" + studentId);
        Score score = new Score();
        score.setId(UUID.randomUUID());
        score.setStudent(student);
        score.setTotal(total);
        return score;
    }
}
