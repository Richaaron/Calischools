package com.calischools.results.repository;

import com.calischools.results.domain.AcademicSession;
import com.calischools.results.domain.Term;
import com.calischools.results.domain.enums.TermName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TermRepository extends JpaRepository<Term, UUID> {

    List<Term> findByAcademicSession(AcademicSession academicSession);

    List<Term> findByAcademicSession_Id(UUID academicSessionId);

    List<Term> findByAcademicSession_IdOrderByNameAsc(UUID academicSessionId);

    Optional<Term> findByAcademicSession_IdAndName(UUID academicSessionId, TermName name);

    List<Term> findByCurrentTrue();

    List<Term> findByAcademicSessionAndCurrentTrue(AcademicSession academicSession);
}
