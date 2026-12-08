package com.calischools.results.domain;

import com.calischools.results.domain.enums.Department;
import com.calischools.results.domain.enums.SchoolSection;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "subjects",
        uniqueConstraints = @UniqueConstraint(name = "uk_subject_code", columnNames = "code"))
@Getter
@Setter
public class Subject {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "code", nullable = false, unique = true)
    private String code;

    @Column(name = "name", nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "school_section", nullable = false)
    private SchoolSection schoolSection;

    @Enumerated(EnumType.STRING)
    @Column(name = "department", nullable = false)
    private Department department = Department.NONE;

    @Column(name = "core", nullable = false)
    private boolean core = true;

    @PrePersist
    void prePersist() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (department == null) {
            department = Department.NONE;
        }
    }
}
