package com.calischools.results.repository;

import com.calischools.results.domain.GradingScale;
import com.calischools.results.domain.enums.SchoolSection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface GradingScaleRepository extends JpaRepository<GradingScale, UUID> {

    List<GradingScale> findBySchoolSectionOrderByOrderIndexAsc(SchoolSection schoolSection);

    List<GradingScale> findBySchoolSection(SchoolSection schoolSection);

    void deleteBySchoolSection(SchoolSection schoolSection);
}
