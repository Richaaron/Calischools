import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { Subject, SubjectRequest } from '../../../core/models';
import { SCHOOL_SECTIONS } from '../../../core/utils/grade.util';
import { openConfirm } from '../../../shared/confirm-dialog/confirm-dialog.component';

/** Must match the backend `Department` enum. */
const DEPARTMENTS = ['SCIENCE', 'ARTS', 'COMMERCIAL', 'NONE'];

@Component({
  selector: 'app-subject-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data?.subject ? 'Edit Subject' : 'New Subject' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Subject Code</mat-label>
            <input matInput formControlName="code" placeholder="e.g. MTH" />
            @if (form.controls.code.hasError('required')) {
              <mat-error>Code is required</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Subject Name</mat-label>
            <input matInput formControlName="name" placeholder="e.g. Mathematics" />
            @if (form.controls.name.hasError('required')) {
              <mat-error>Name is required</mat-error>
            }
          </mat-form-field>
        </div>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Section</mat-label>
            <mat-select formControlName="schoolSection">
              @for (section of sections; track section) {
                <mat-option [value]="section">{{ section }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Department</mat-label>
            <mat-select formControlName="department">
              @for (department of departments; track department) {
                <mat-option [value]="department">{{ department }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>
        <mat-checkbox formControlName="core">Core Subject</mat-checkbox>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class SubjectDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly data = inject<{ subject?: Subject }>(MAT_DIALOG_DATA, { optional: true });
  private readonly dialogRef = inject(MatDialogRef<SubjectDialogComponent>);
  readonly sections = SCHOOL_SECTIONS;
  readonly departments = DEPARTMENTS;

  readonly form = this.fb.group({
    code: [this.data?.subject?.code ?? '', [Validators.required]],
    name: [this.data?.subject?.name ?? '', [Validators.required]],
    schoolSection: [this.data?.subject?.schoolSection ?? 'PRIMARY', [Validators.required]],
    department: [this.data?.subject?.department ?? 'NONE'],
    core: [this.data?.subject?.core ?? false],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.dialogRef.close(this.form.getRawValue() as SubjectRequest);
  }
}

@Component({
  selector: 'app-subjects',
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    MatFormFieldModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  templateUrl: './subjects.component.html',
  styleUrl: './subjects.component.scss',
})
export class SubjectsComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly sections = SCHOOL_SECTIONS;
  readonly subjects = signal<Subject[]>([]);
  readonly loading = signal(false);
  readonly sectionFilter = signal<string>('');

  readonly columns = ['code', 'name', 'schoolSection', 'department', 'core', 'actions'];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.admin.getSubjects(this.sectionFilter() || undefined).subscribe({
      next: (subjects) => {
        this.subjects.set(subjects);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load subjects.');
      },
    });
  }

  onSectionChange(section: string): void {
    this.sectionFilter.set(section);
    this.load();
  }

  create(): void {
    const ref = this.dialog.open(SubjectDialogComponent, { width: '520px' });
    ref.afterClosed().subscribe((request: SubjectRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.createSubject(request).subscribe({
        next: () => {
          this.snackBar.open('Subject created.', 'Dismiss', { duration: 3000 });
          this.load();
        },
        error: () => this.error('Could not create subject.'),
      });
    });
  }

  edit(subject: Subject): void {
    const ref = this.dialog.open(SubjectDialogComponent, { width: '520px', data: { subject } });
    ref.afterClosed().subscribe((request: SubjectRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.updateSubject(subject.id, request).subscribe({
        next: () => {
          this.snackBar.open('Subject updated.', 'Dismiss', { duration: 3000 });
          this.load();
        },
        error: () => this.error('Could not update subject.'),
      });
    });
  }

  remove(subject: Subject): void {
    openConfirm(this.dialog, {
      title: 'Delete Subject',
      message: `Delete subject "${subject.name}"?`,
      confirmText: 'Delete',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
          return;
        }
        this.admin.deleteSubject(subject.id).subscribe({
          next: () => {
            this.snackBar.open('Subject deleted.', 'Dismiss', { duration: 3000 });
            this.load();
          },
          error: () => this.error('Could not delete subject.'),
        });
      });
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}
