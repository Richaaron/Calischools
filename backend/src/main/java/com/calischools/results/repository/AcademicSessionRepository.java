package com.calischools.results.repository;

import com.calischools.results.domain.AcademicSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AcademicSessionRepository extends JpaRepository<AcademicSession, UUID> {

    Optional<AcademicSession> findByName(String name);

    boolean existsByName(String name);

    List<AcademicSession> findByCurrentTrue();

    List<AcademicSession> findAllByOrderByNameDesc();
}
