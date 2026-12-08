import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { SchoolClass, SchoolClassRequest, Teacher } from '../../../core/models';
import { SCHOOL_SECTIONS } from '../../../core/utils/grade.util';
import { openConfirm } from '../../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-class-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data?.schoolClass ? 'Edit Class' : 'New Class' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Class Name</mat-label>
          <input matInput formControlName="name" placeholder="e.g. Primary 5" />
          @if (form.controls.name.hasError('required')) {
            <mat-error>Name is required</mat-error>
          }
        </mat-form-field>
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
            <mat-label>Level</mat-label>
            <input matInput formControlName="level" placeholder="e.g. 5" />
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
export class ClassDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly data = inject<{ schoolClass?: SchoolClass }>(MAT_DIALOG_DATA, { optional: true });
  private readonly dialogRef = inject(MatDialogRef<ClassDialogComponent>);
  readonly sections = SCHOOL_SECTIONS;

  readonly form = this.fb.group({
    name: [this.data?.schoolClass?.name ?? '', [Validators.required]],
    schoolSection: [this.data?.schoolClass?.schoolSection ?? 'PRIMARY', [Validators.required]],
    level: [this.data?.schoolClass?.level ?? '', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.dialogRef.close(this.form.getRawValue() as SchoolClassRequest);
  }
}

@Component({
  selector: 'app-form-teacher-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Form Teacher</h2>
    <form (ngSubmit)="submit()">
      <mat-dialog-content>
        <p class="dialog-hint">Class: <strong>{{ data.schoolClass.name }}</strong></p>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Form Teacher</mat-label>
          <mat-select [formControl]="teacherId">
            <mat-option [value]="null">— None —</mat-option>
            @for (teacher of data.teachers; track teacher.id) {
              <mat-option [value]="teacher.id">{{ teacher.firstName }} {{ teacher.lastName }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button color="primary" type="submit">Save</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class FormTeacherDialogComponent {
  readonly data = inject<{ schoolClass: SchoolClass; teachers: Teacher[] }>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<FormTeacherDialogComponent>);
  readonly teacherId = new FormControl<string | null>(this.data.schoolClass.formTeacherId ?? null);

  submit(): void {
    this.dialogRef.close(this.teacherId.value);
  }
}

@Component({
  selector: 'app-classes',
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
  templateUrl: './classes.component.html',
  styleUrl: './classes.component.scss',
})
export class ClassesComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly sections = SCHOOL_SECTIONS;
  readonly classes = signal<SchoolClass[]>([]);
  readonly teachers = signal<Teacher[]>([]);
  readonly loading = signal(false);
  readonly sectionFilter = signal<string>('');

  readonly columns = ['name', 'schoolSection', 'level', 'formTeacher', 'actions'];

  ngOnInit(): void {
    this.load();
    this.admin.getTeachers().subscribe({
      next: (teachers) => this.teachers.set(teachers),
      error: () => this.error('Could not load teachers.'),
    });
  }

  load(): void {
    this.loading.set(true);
    this.admin.getClasses(this.sectionFilter() || undefined).subscribe({
      next: (classes) => {
        this.classes.set(classes);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load classes.');
      },
    });
  }

  onSectionChange(section: string): void {
    this.sectionFilter.set(section);
    this.load();
  }

  create(): void {
    const ref = this.dialog.open(ClassDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe((request: SchoolClassRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.createClass(request).subscribe({
        next: () => {
          this.snackBar.open('Class created.', 'Dismiss', { duration: 3000 });
          this.load();
        },
        error: () => this.error('Could not create class.'),
      });
    });
  }

  edit(schoolClass: SchoolClass): void {
    const ref = this.dialog.open(ClassDialogComponent, {
      width: '480px',
      data: { schoolClass },
    });
    ref.afterClosed().subscribe((request: SchoolClassRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.updateClass(schoolClass.id, request).subscribe({
        next: () => {
          this.snackBar.open('Class updated.', 'Dismiss', { duration: 3000 });
          this.load();
        },
        error: () => this.error('Could not update class.'),
      });
    });
  }

  assignFormTeacher(schoolClass: SchoolClass): void {
    const ref = this.dialog.open(FormTeacherDialogComponent, {
      width: '420px',
      data: { schoolClass, teachers: this.teachers() },
    });
    ref.afterClosed().subscribe((teacherId: string | null | undefined) => {
      if (teacherId === undefined) {
        return;
      }
      this.admin.setClassFormTeacher(schoolClass.id, teacherId).subscribe({
        next: () => {
          this.snackBar.open('Form teacher updated.', 'Dismiss', { duration: 3000 });
          this.load();
        },
        error: () => this.error('Could not assign form teacher.'),
      });
    });
  }

  remove(schoolClass: SchoolClass): void {
    openConfirm(this.dialog, {
      title: 'Delete Class',
      message: `Delete class "${schoolClass.name}"?`,
      confirmText: 'Delete',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
          return;
        }
        this.admin.deleteClass(schoolClass.id).subscribe({
          next: () => {
            this.snackBar.open('Class deleted.', 'Dismiss', { duration: 3000 });
            this.load();
          },
          error: () => this.error('Could not delete class.'),
        });
      });
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}
