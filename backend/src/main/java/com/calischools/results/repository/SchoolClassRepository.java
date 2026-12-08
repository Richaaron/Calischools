package com.calischools.results.repository;

import com.calischools.results.domain.SchoolClass;
import com.calischools.results.domain.enums.SchoolSection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SchoolClassRepository extends JpaRepository<SchoolClass, UUID> {

    List<SchoolClass> findBySchoolSectionOrderByLevelAsc(SchoolSection schoolSection);

    List<SchoolClass> findAllByOrderByLevelAsc();

    Optional<SchoolClass> findByName(String name);

    boolean existsByName(String name);
}
