package com.calischools.results.repository;

import com.calischools.results.domain.Subject;
import com.calischools.results.domain.enums.SchoolSection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SubjectRepository extends JpaRepository<Subject, UUID> {

    Optional<Subject> findByCode(String code);

    boolean existsByCode(String code);

    List<Subject> findBySchoolSectionOrderByNameAsc(SchoolSection schoolSection);

    List<Subject> findAllByOrderByCodeAsc();
}
