package com.calischools.results.repository;

import com.calischools.results.domain.Student;
import com.calischools.results.domain.Term;
import com.calischools.results.domain.TermResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TermResultRepository extends JpaRepository<TermResult, UUID> {

    Optional<TermResult> findByStudentAndTerm(Student student, Term term);

    Optional<TermResult> findByStudent_IdAndTerm_Id(UUID studentId, UUID termId);

    List<TermResult> findByTerm(Term term);

    List<TermResult> findByTerm_Id(UUID termId);

    List<TermResult> findByStudent(Student student);

    List<TermResult> findByStudent_Id(UUID studentId);
}
