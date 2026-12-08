package com.calischools.results.domain.embed;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.Setter;

@Embeddable
@Getter
@Setter
public class AffectiveRatings {

    @Column(name = "affective_punctuality")
    private Integer punctuality;

    @Column(name = "affective_neatness")
    private Integer neatness;

    @Column(name = "affective_honesty")
    private Integer honesty;

    @Column(name = "affective_politeness")
    private Integer politeness;

    @Column(name = "affective_participation")
    private Integer participation;
}
