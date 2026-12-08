package com.calischools.results.domain;

import com.calischools.results.domain.embed.AffectiveRatings;
import com.calischools.results.domain.embed.PsychomotorRatings;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "term_results",
        uniqueConstraints = @UniqueConstraint(name = "uk_term_result", columnNames = {"student_id", "term_id"}))
@Getter
@Setter
public class TermResult {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "term_id", nullable = false)
    private Term term;

    @Column(name = "subject_count")
    private Integer subjectCount;

    @Column(name = "total_score")
    private Integer totalScore;

    @Column(name = "average")
    private Double average;

    @Column(name = "position")
    private Integer position;

    @Column(name = "class_size")
    private Integer classSize;

    @Embedded
    private AffectiveRatings affective;

    @Embedded
    private PsychomotorRatings psychomotor;

    @Column(name = "class_teacher_remark")
    private String classTeacherRemark;

    @Column(name = "principal_remark")
    private String principalRemark;

    @Column(name = "published", nullable = false)
    private boolean published = false;

    @Column(name = "computed_at")
    private LocalDateTime computedAt;

    @PrePersist
    void prePersist() {
        if (id == null) {
            id = UUID.randomUUID();
        }
    }
}
