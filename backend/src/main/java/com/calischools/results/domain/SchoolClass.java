package com.calischools.results.domain;

import com.calischools.results.domain.enums.SchoolSection;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "school_classes")
@Getter
@Setter
public class SchoolClass {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Column(name = "name", nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "school_section", nullable = false)
    private SchoolSection schoolSection;

    @Column(name = "level", nullable = false)
    private int level;

    /**
     * The teacher responsible for this class (its "class teacher"). Optional.
     * A class can have at most one form teacher.
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "form_teacher_id")
    private Teacher formTeacher;

    @PrePersist
    void prePersist() {
        if (id == null) {
            id = UUID.randomUUID();
        }
    }
}
