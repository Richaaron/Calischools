package com.calischools.results.domain;

import com.calischools.results.domain.enums.SchoolSection;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "grading_scales")
@Getter
@Setter
public class GradingScale {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "school_section", nullable = false)
    private SchoolSection schoolSection;

    @Column(name = "grade", nullable = false)
    private String grade;

    @Column(name = "min_score", nullable = false)
    private int minScore;

    @Column(name = "max_score", nullable = false)
    private int maxScore;

    @Column(name = "remark")
    private String remark;

    @Column(name = "order_index", nullable = false)
    private int orderIndex;

    @PrePersist
    void prePersist() {
        if (id == null) {
            id = UUID.randomUUID();
        }
    }
}
