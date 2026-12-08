import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { ClassSubject, ClassSubjectRequest, SchoolClass, Subject, Teacher } from '../../../core/models';
import { openConfirm } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-class-subject-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Add Class Subject</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Subject</mat-label>
          <mat-select formControlName="subjectId">
            @for (subject of data.subjects; track subject.id) {
              <mat-option [value]="subject.id">{{ subject.code }} — {{ subject.name }}</mat-option>
            }
          </mat-select>
          @if (form.controls.subjectId.hasError('required')) {
            <mat-error>Subject is required</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Teacher</mat-label>
          <mat-select formControlName="teacherId">
            <mat-option [value]="null">Unassigned</mat-option>
            @for (teacher of data.teachers; track teacher.id) {
              <mat-option [value]="teacher.id">
                {{ teacher.firstName }} {{ teacher.lastName }}
              </mat-option>
            }
          </mat-select>
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Add</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class ClassSubjectDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly data = inject<{ schoolClassId: string; subjects: Subject[]; teachers: Teacher[] }>(
    MAT_DIALOG_DATA,
  );
  private readonly dialogRef = inject(MatDialogRef<ClassSubjectDialogComponent>);

  readonly form = this.fb.group({
    subjectId: this.fb.control<string | null>(null, Validators.required),
    teacherId: this.fb.control<string | null>(null),
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const request: ClassSubjectRequest = {
      schoolClassId: this.data.schoolClassId,
      subjectId: value.subjectId ?? '',
      teacherId: value.teacherId,
    };
    this.dialogRef.close(request);
  }
}

@Component({
  selector: 'app-class-subjects',
  imports: [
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
  templateUrl: './class-subjects.component.html',
  styleUrl: './class-subjects.component.scss',
})
export class ClassSubjectsComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly classes = signal<SchoolClass[]>([]);
  readonly teachers = signal<Teacher[]>([]);
  readonly subjects = signal<Subject[]>([]);
  readonly classSubjects = signal<ClassSubject[]>([]);
  readonly selectedClassId = signal<string | null>(null);
  readonly loading = signal(false);

  readonly columns = ['subjectCode', 'subjectName', 'teacher', 'actions'];

  ngOnInit(): void {
    this.admin.getClasses().subscribe({
      next: (classes) => this.classes.set(classes),
      error: () => this.error('Could not load classes.'),
    });
    this.admin.getTeachers().subscribe({
      next: (teachers) => this.teachers.set(teachers),
      error: () => this.error('Could not load teachers.'),
    });
  }

  onClassChange(classId: string): void {
    this.selectedClassId.set(classId);
    this.loadClassSubjects(classId);
    const selected = this.classes().find((c) => c.id === classId);
    if (selected) {
      this.admin.getSubjects(selected.schoolSection).subscribe({
        next: (subjects) => this.subjects.set(subjects),
        error: () => this.error('Could not load subjects.'),
      });
    }
  }

  loadClassSubjects(classId: string): void {
    this.loading.set(true);
    this.admin.getClassSubjects(classId).subscribe({
      next: (rows) => {
        this.classSubjects.set(rows);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load class subjects.');
      },
    });
  }

  add(): void {
    const classId = this.selectedClassId();
    if (!classId) {
      return;
    }
    const ref = this.dialog.open(ClassSubjectDialogComponent, {
      width: '520px',
      data: { schoolClassId: classId, subjects: this.subjects(), teachers: this.teachers() },
    });
    ref.afterClosed().subscribe((request: ClassSubjectRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.createClassSubject(request).subscribe({
        next: () => {
          this.snackBar.open('Subject assigned.', 'Dismiss', { duration: 3000 });
          this.loadClassSubjects(classId);
        },
        error: () => this.error('Could not assign subject.'),
      });
    });
  }

  assignTeacher(row: ClassSubject, teacherId: string | null): void {
    this.admin.updateClassSubject(row.id, { teacherId }).subscribe({
      next: () => {
        this.snackBar.open('Teacher updated.', 'Dismiss', { duration: 3000 });
        const classId = this.selectedClassId();
        if (classId) {
          this.loadClassSubjects(classId);
        }
      },
      error: () => this.error('Could not update teacher.'),
    });
  }

  remove(row: ClassSubject): void {
    openConfirm(this.dialog, {
      title: 'Remove Subject',
      message: `Remove "${row.subjectName}" from ${row.schoolClassName}?`,
      confirmText: 'Remove',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
          return;
        }
        this.admin.deleteClassSubject(row.id).subscribe({
          next: () => {
            this.snackBar.open('Subject removed.', 'Dismiss', { duration: 3000 });
            const classId = this.selectedClassId();
            if (classId) {
              this.loadClassSubjects(classId);
            }
          },
          error: () => this.error('Could not remove subject.'),
        });
      });
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}
