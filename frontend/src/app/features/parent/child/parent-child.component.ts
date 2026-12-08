import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ParentService } from '../../../core/services/parent.service';
import { ReferenceService } from '../../../core/services/reference.service';
import { AcademicSession, ReportCard, Term } from '../../../core/models';
import { ReportCardComponent } from '../../../shared/report-card/report-card.component';
import { downloadBlob } from '../../../shared/utils/download.util';

@Component({
  selector: 'app-parent-child',
  imports: [
    FormsModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    ReportCardComponent,
  ],
  templateUrl: './parent-child.component.html',
  styleUrl: './parent-child.component.scss',
})
export class ParentChildComponent implements OnInit {
  private readonly parent = inject(ParentService);
  private readonly reference = inject(ReferenceService);
  private readonly route = inject(ActivatedRoute);
  private readonly snackBar = inject(MatSnackBar);

  readonly studentId = signal<string>('');
  readonly sessions = signal<AcademicSession[]>([]);
  readonly terms = signal<Term[]>([]);
  readonly selectedSessionId = signal<string | null>(null);
  readonly termId = signal<string | null>(null);
  readonly card = signal<ReportCard | null>(null);
  readonly loading = signal(false);
  readonly downloading = signal(false);

  ngOnInit(): void {
    this.studentId.set(this.route.snapshot.paramMap.get('id') ?? '');
    this.reference.getSessions().subscribe({
      next: (sessions) => {
        this.sessions.set(sessions);
        const current = sessions.find((session) => session.current) ?? sessions[0];
        if (current) {
          this.onSessionChange(current.id);
        }
      },
      error: () => this.snackBar.open('Could not load sessions.', 'Dismiss', { duration: 5000 }),
    });
  }

  onSessionChange(sessionId: string): void {
    this.selectedSessionId.set(sessionId);
    this.termId.set(null);
    this.card.set(null);
    this.terms.set([]);
    this.reference.getTerms(sessionId).subscribe({
      next: (terms) => {
        this.terms.set(terms);
        const current = terms.find((term) => term.current) ?? terms[0];
        if (current) {
          this.onTermChange(current.id);
        }
      },
      error: () => this.snackBar.open('Could not load terms.', 'Dismiss', { duration: 5000 }),
    });
  }

  onTermChange(termId: string | null): void {
    this.termId.set(termId ?? null);
    const id = this.studentId();
    const term = this.termId();
    if (!id || !term) {
      return;
    }
    this.loading.set(true);
    this.parent.getChildResults(id, term).subscribe({
      next: (card) => {
        this.card.set(card);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.card.set(null);
        this.snackBar.open('Could not load results for this term.', 'Dismiss', { duration: 5000 });
      },
    });
  }

  downloadPdf(): void {
    const id = this.studentId();
    const term = this.termId();
    if (!id || !term) {
      return;
    }
    this.downloading.set(true);
    this.parent.getChildReportCardPdf(id, term).subscribe({
      next: (blob) => {
        this.downloading.set(false);
        downloadBlob(blob, `report-card-${id}.pdf`);
      },
      error: () => {
        this.downloading.set(false);
        this.snackBar.open('Could not download PDF.', 'Dismiss', { duration: 5000 });
      },
    });
  }
}
