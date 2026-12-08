package com.calischools.results.repository;

import com.calischools.results.domain.ClassSubject;
import com.calischools.results.domain.Score;
import com.calischools.results.domain.Student;
import com.calischools.results.domain.Term;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ScoreRepository extends JpaRepository<Score, UUID> {

    List<Score> findByStudentAndTerm(Student student, Term term);

    List<Score> findByStudent_IdAndTerm_Id(UUID studentId, UUID termId);

    List<Score> findByClassSubjectAndTerm(ClassSubject classSubject, Term term);

    List<Score> findByClassSubject_IdAndTerm_Id(UUID classSubjectId, UUID termId);

    Optional<Score> findByStudent_IdAndClassSubject_IdAndTerm_Id(UUID studentId, UUID classSubjectId, UUID termId);

    List<Score> findByStudent(Student student);
}
