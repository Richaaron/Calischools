import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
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
import { openConfirm } from '../../../shared/confirm-dialog/confirm-dialog.component';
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
  selector: 'app-principal-remark-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Principal's Remark</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <p class="remark-subtitle">{{ data.studentName }}</p>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Remark</mat-label>
          <textarea matInput rows="4" formControlName="principalRemark"></textarea>
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button color="primary" type="submit">Save</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: ['.remark-subtitle { margin: 0 0 12px; font-weight: 500; }'],
})
export class PrincipalRemarkDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly data = inject<{ studentName: string; remark: string }>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<PrincipalRemarkDialogComponent>);

  readonly form = this.fb.group({
    principalRemark: [this.data.remark ?? ''],
  });

  submit(): void {
    this.dialogRef.close(this.form.getRawValue().principalRemark);
  }
}

@Component({
  selector: 'app-results',
  imports: [
    MatTableModule,
    MatPaginatorModule,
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
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly pagedResults = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.results().slice(start, start + this.pageSize());
  });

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
    'principalRemark',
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
        this.pageIndex.set(0);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load results.');
      },
    });
  }

  onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  publish(): void {
    const classId = this.selectedClassId();
    const termId = this.selectedTermId();
    if (!classId || !termId) {
      return;
    }
    openConfirm(this.dialog, {
      title: 'Publish Results',
      message: 'Publish results for the selected class and term? Parents will be able to see them.',
      confirmText: 'Publish',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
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
      });
  }

  unpublish(): void {
    const classId = this.selectedClassId();
    const termId = this.selectedTermId();
    if (!classId || !termId) {
      return;
    }
    openConfirm(this.dialog, {
      title: 'Unpublish Results',
      message: 'Unpublish results for the selected class and term? Parents will no longer see them.',
      confirmText: 'Unpublish',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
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

  editPrincipalRemark(row: TermResultRow): void {
    const termId = this.selectedTermId();
    const classId = this.selectedClassId();
    if (!termId || !classId) {
      return;
    }
    const ref = this.dialog.open(PrincipalRemarkDialogComponent, {
      width: '520px',
      data: { studentName: row.studentName, remark: row.principalRemark ?? '' },
    });
    ref.afterClosed().subscribe((remark: string | undefined) => {
      if (remark === undefined) {
        return;
      }
      this.admin
        .savePrincipalRemark({ studentId: row.studentId, termId, principalRemark: remark })
        .subscribe({
          next: () => {
            this.snackBar.open('Principal remark saved.', 'Dismiss', { duration: 3000 });
            this.loadResults(classId, termId);
          },
          error: () => this.error('Could not save principal remark.'),
        });
    });
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}
