package com.calischools.results.domain.embed;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.Setter;

@Embeddable
@Getter
@Setter
public class PsychomotorRatings {

    @Column(name = "psychomotor_handwriting")
    private Integer handwriting;

    @Column(name = "psychomotor_sports")
    private Integer sports;

    @Column(name = "psychomotor_drawing")
    private Integer drawing;

    @Column(name = "psychomotor_handling_tools")
    private Integer handlingTools;
}
