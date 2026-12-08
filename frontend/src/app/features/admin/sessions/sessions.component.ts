import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { AcademicSession, SessionRequest, Term, TermRequest } from '../../../core/models';
import { openConfirm } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-session-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data?.session ? 'Edit Session' : 'New Session' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Session Name</mat-label>
          <input matInput formControlName="name" placeholder="e.g. 2025/2026" />
          @if (form.controls.name.hasError('required')) {
            <mat-error>Name is required</mat-error>
          }
        </mat-form-field>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Start Date</mat-label>
            <input matInput type="date" formControlName="startDate" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>End Date</mat-label>
            <input matInput type="date" formControlName="endDate" />
          </mat-form-field>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class SessionDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly data = inject<{ session?: AcademicSession }>(MAT_DIALOG_DATA, { optional: true });
  private readonly dialogRef = inject(MatDialogRef<SessionDialogComponent>);

  readonly form = this.fb.group({
    name: [this.data?.session?.name ?? '', [Validators.required]],
    startDate: [this.data?.session?.startDate ?? '', [Validators.required]],
    endDate: [this.data?.session?.endDate ?? '', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.dialogRef.close(this.form.getRawValue() as SessionRequest);
  }
}

@Component({
  selector: 'app-term-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>New Term</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <p class="session-hint">Session: <strong>{{ data.sessionName }}</strong></p>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Term Name</mat-label>
          <input matInput formControlName="name" placeholder="e.g. First Term" />
          @if (form.controls.name.hasError('required')) {
            <mat-error>Name is required</mat-error>
          }
        </mat-form-field>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Start Date</mat-label>
            <input matInput type="date" formControlName="startDate" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>End Date</mat-label>
            <input matInput type="date" formControlName="endDate" />
          </mat-form-field>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: ['.session-hint { margin: 0 0 12px; }'],
})
export class TermDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly data = inject<{ academicSessionId: string; sessionName: string }>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<TermDialogComponent>);

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    startDate: ['', [Validators.required]],
    endDate: ['', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const request: TermRequest = {
      academicSessionId: this.data.academicSessionId,
      name: value.name,
      startDate: value.startDate,
      endDate: value.endDate,
    };
    this.dialogRef.close(request);
  }
}

@Component({
  selector: 'app-sessions',
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTooltipModule,
    MatDialogModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './sessions.component.html',
  styleUrl: './sessions.component.scss',
})
export class SessionsComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly sessions = signal<AcademicSession[]>([]);
  readonly terms = signal<Term[]>([]);
  readonly loading = signal(false);
  readonly termsLoading = signal(false);
  readonly selectedSession = signal<AcademicSession | null>(null);

  readonly sessionColumns = ['name', 'startDate', 'endDate', 'current', 'actions'];
  readonly termColumns = ['name', 'startDate', 'endDate', 'current', 'actions'];

  ngOnInit(): void {
    this.loadSessions();
  }

  loadSessions(): void {
    this.loading.set(true);
    this.admin.getSessions().subscribe({
      next: (sessions) => {
        this.sessions.set(sessions);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load sessions.');
      },
    });
  }

  selectSession(session: AcademicSession): void {
    this.selectedSession.set(session);
    this.loadTerms(session.id);
  }

  loadTerms(sessionId: string): void {
    this.termsLoading.set(true);
    this.admin.getTerms(sessionId).subscribe({
      next: (terms) => {
        this.terms.set(terms);
        this.termsLoading.set(false);
      },
      error: () => {
        this.termsLoading.set(false);
        this.error('Could not load terms.');
      },
    });
  }

  createSession(): void {
    const ref = this.dialog.open(SessionDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe((request: SessionRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.createSession(request).subscribe({
        next: () => {
          this.snackBar.open('Session created.', 'Dismiss', { duration: 3000 });
          this.loadSessions();
        },
        error: () => this.error('Could not create session.'),
      });
    });
  }

  editSession(session: AcademicSession): void {
    const ref = this.dialog.open(SessionDialogComponent, { width: '480px', data: { session } });
    ref.afterClosed().subscribe((request: SessionRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.updateSession(session.id, request).subscribe({
        next: () => {
          this.snackBar.open('Session updated.', 'Dismiss', { duration: 3000 });
          this.loadSessions();
        },
        error: () => this.error('Could not update session.'),
      });
    });
  }

  setCurrentSession(session: AcademicSession): void {
    this.admin.setCurrentSession(session.id).subscribe({
      next: () => {
        this.snackBar.open('Active session updated.', 'Dismiss', { duration: 3000 });
        this.loadSessions();
      },
      error: () => this.error('Could not set active session.'),
    });
  }

  deleteSession(session: AcademicSession): void {
    openConfirm(this.dialog, {
      title: 'Delete Session',
      message: `Delete session "${session.name}"? This cannot be undone.`,
      confirmText: 'Delete',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
          return;
        }
        this.admin.deleteSession(session.id).subscribe({
          next: () => {
            this.snackBar.open('Session deleted.', 'Dismiss', { duration: 3000 });
            if (this.selectedSession()?.id === session.id) {
              this.selectedSession.set(null);
              this.terms.set([]);
            }
            this.loadSessions();
          },
          error: () => this.error('Could not delete session.'),
        });
      });
  }

  createTerm(): void {
    const session = this.selectedSession();
    if (!session) {
      return;
    }
    const ref = this.dialog.open(TermDialogComponent, {
      width: '480px',
      data: { academicSessionId: session.id, sessionName: session.name },
    });
    ref.afterClosed().subscribe((request: TermRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.createTerm(request).subscribe({
        next: () => {
          this.snackBar.open('Term created.', 'Dismiss', { duration: 3000 });
          this.loadTerms(session.id);
        },
        error: () => this.error('Could not create term.'),
      });
    });
  }

  setCurrentTerm(term: Term): void {
    this.admin.setCurrentTerm(term.id).subscribe({
      next: () => {
        this.snackBar.open('Active term updated.', 'Dismiss', { duration: 3000 });
        const session = this.selectedSession();
        if (session) {
          this.loadTerms(session.id);
        }
      },
      error: () => this.error('Could not set active term.'),
    });
  }

  deleteTerm(term: Term): void {
    openConfirm(this.dialog, {
      title: 'Delete Term',
      message: `Delete term "${term.name}"?`,
      confirmText: 'Delete',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
          return;
        }
        this.admin.deleteTerm(term.id).subscribe({
          next: () => {
            this.snackBar.open('Term deleted.', 'Dismiss', { duration: 3000 });
            const session = this.selectedSession();
            if (session) {
              this.loadTerms(session.id);
            }
          },
          error: () => this.error('Could not delete term.'),
        });
      });
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}
