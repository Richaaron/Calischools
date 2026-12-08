import { Component, Input } from '@angular/core';
import { AffectiveTraits, PsychomotorSkills, ReportCard } from '../../core/models';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-report-card',
  imports: [MatIconModule, MatButtonModule],
  templateUrl: './report-card.component.html',
  styleUrl: './report-card.component.scss',
})
export class ReportCardComponent {
  @Input() card: ReportCard | null = null;
  @Input() showToolbar = false;

  print(): void {
    window.print();
  }

  affectiveEntries(traits: AffectiveTraits): { label: string; value: number }[] {
    return [
      { label: 'Punctuality', value: traits.punctuality },
      { label: 'Neatness', value: traits.neatness },
      { label: 'Honesty', value: traits.honesty },
      { label: 'Politeness', value: traits.politness },
      { label: 'Participation', value: traits.participation },
    ];
  }

  psychomotorEntries(skills: PsychomotorSkills): { label: string; value: number }[] {
    return [
      { label: 'Handwriting', value: skills.handwriting },
      { label: 'Sports', value: skills.sports },
      { label: 'Drawing', value: skills.drawing },
      { label: 'Handling Tools', value: skills.handlingTools },
    ];
  }
}
