import { Component, OnInit, inject, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import {
  AcademicSession,
  ReportCard,
  SchoolClass,
  Term,
  TermResultRow,
} from '../../../core/models';
import { ReportCardComponent } from '../../../shared/report-card/report-card.component';
import { downloadBlob } from '../../../shared/utils/download.util';

@Component({
  selector: 'app-report-card-dialog',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    ReportCardComponent,
  ],
  template: `
    <h2 mat-dialog-title>Report Card</h2>
    <mat-dialog-content class="rc-dialog-content">
      @if (loading()) {
        <div class="spinner-container"><mat-spinner diameter="40"></mat-spinner></div>
      } @else {
        <app-report-card [card]="card()" />
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="no-print">
      <button mat-stroked-button (click)="print()">
        <mat-icon>print</mat-icon>
        Print
      </button>
      <button mat-stroked-button color="primary" [disabled]="downloading()" (click)="downloadPdf()">
        <mat-icon>download</mat-icon>
        Download PDF
      </button>
      <button mat-flat-button mat-dialog-close>Close</button>
    </mat-dialog-actions>
  `,
  styles: ['.rc-dialog-content { max-height: 75vh; }'],
})
export class ReportCardDialogComponent {
  private readonly admin = inject(AdminService);
  private readonly snackBar = inject(MatSnackBar);
  readonly data = inject<{ studentId: string; termId: string; studentName: string }>(MAT_DIALOG_DATA);

  readonly card = signal<ReportCard | null>(null);
  readonly loading = signal(true);
  readonly downloading = signal(false);

  constructor() {
    this.admin.getReportCard(this.data.studentId, this.data.termId).subscribe({
      next: (card) => {
        this.card.set(card);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Could not load report card.', 'Dismiss', { duration: 5000 });
      },
    });
  }

  print(): void {
    window.print();
  }

  downloadPdf(): void {
    this.downloading.set(true);
    this.admin.getReportCardPdf(this.data.studentId, this.data.termId).subscribe({
      next: (blob) => {
        this.downloading.set(false);
        downloadBlob(blob, `report-card-${this.data.studentName}.pdf`);
      },
      error: () => {
        this.downloading.set(false);
        this.snackBar.open('Could not download PDF.', 'Dismiss', { duration: 5000 });
      },
    });
  }
}

@Component({
  selector: 'app-results',
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    MatFormFieldModule,
    MatCardModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  templateUrl: './results.component.html',
  styleUrl: './results.component.scss',
})
export class ResultsComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly classes = signal<SchoolClass[]>([]);
  readonly sessions = signal<AcademicSession[]>([]);
  readonly terms = signal<Term[]>([]);
  readonly results = signal<TermResultRow[]>([]);
  readonly loading = signal(false);
  readonly actionLoading = signal(false);

  readonly selectedClassId = signal<string | null>(null);
  readonly selectedSessionId = signal<string | null>(null);
  readonly selectedTermId = signal<string | null>(null);

  readonly columns = [
    'studentName',
    'admissionNumber',
    'subjectCount',
    'totalScore',
    'average',
    'position',
    'published',
    'actions',
  ];

  ngOnInit(): void {
    this.admin.getClasses().subscribe({
      next: (classes) => this.classes.set(classes),
      error: () => this.error('Could not load classes.'),
    });
    this.admin.getSessions().subscribe({
      next: (sessions) => {
        this.sessions.set(sessions);
        const active = sessions.find((s) => s.current) ?? sessions[0];
        if (active) {
          this.selectedSessionId.set(active.id);
          this.loadTerms(active.id);
        }
      },
      error: () => this.error('Could not load sessions.'),
    });
  }

  onClassChange(classId: string): void {
    this.selectedClassId.set(classId);
    this.maybeLoadResults();
  }

  onSessionChange(sessionId: string): void {
    this.selectedSessionId.set(sessionId);
    this.selectedTermId.set(null);
    this.results.set([]);
    this.loadTerms(sessionId);
  }

  onTermChange(termId: string): void {
    this.selectedTermId.set(termId);
    this.maybeLoadResults();
  }

  loadTerms(sessionId: string): void {
    this.admin.getTerms(sessionId).subscribe({
      next: (terms) => {
        this.terms.set(terms);
        const current = terms.find((t) => t.current) ?? terms[0];
        if (current) {
          this.selectedTermId.set(current.id);
          this.maybeLoadResults();
        }
      },
      error: () => this.error('Could not load terms.'),
    });
  }

  maybeLoadResults(): void {
    const classId = this.selectedClassId();
    const termId = this.selectedTermId();
    if (!classId || !termId) {
      return;
    }
    this.loadResults(classId, termId);
  }

  loadResults(classId: string, termId: string): void {
    this.loading.set(true);
    this.admin.getResults(classId, termId).subscribe({
      next: (rows) => {
        this.results.set(rows);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load results.');
      },
    });
  }

  publish(): void {
    const classId = this.selectedClassId();
    const termId = this.selectedTermId();
    if (!classId || !termId) {
      return;
    }
    this.actionLoading.set(true);
    this.admin.publishResults({ classId, termId }).subscribe({
      next: () => {
        this.actionLoading.set(false);
        this.snackBar.open('Results published.', 'Dismiss', { duration: 3000 });
        this.loadResults(classId, termId);
      },
      error: () => {
        this.actionLoading.set(false);
        this.error('Could not publish results.');
      },
    });
  }

  unpublish(): void {
    const classId = this.selectedClassId();
    const termId = this.selectedTermId();
    if (!classId || !termId) {
      return;
    }
    this.actionLoading.set(true);
    this.admin.unpublishResults({ classId, termId }).subscribe({
      next: () => {
        this.actionLoading.set(false);
        this.snackBar.open('Results unpublished.', 'Dismiss', { duration: 3000 });
        this.loadResults(classId, termId);
      },
      error: () => {
        this.actionLoading.set(false);
        this.error('Could not unpublish results.');
      },
    });
  }

  viewReportCard(row: TermResultRow): void {
    const termId = this.selectedTermId();
    if (!termId) {
      return;
    }
    this.dialog.open(ReportCardDialogComponent, {
      width: '900px',
      maxWidth: '95vw',
      data: { studentId: row.studentId, termId, studentName: row.studentName },
    });
  }

  downloadPdf(row: TermResultRow): void {
    const termId = this.selectedTermId();
    if (!termId) {
      return;
    }
    this.admin.getReportCardPdf(row.studentId, termId).subscribe({
      next: (blob) => downloadBlob(blob, `report-card-${row.studentName}.pdf`),
      error: () => this.error('Could not download PDF.'),
    });
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}
