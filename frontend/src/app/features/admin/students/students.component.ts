import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { LinkParentRequest, SchoolClass, Student, StudentRequest } from '../../../core/models';
import { openConfirm } from '../../../shared/confirm-dialog/confirm-dialog.component';
import { PasswordDialogComponent } from '../../../shared/password-dialog/password-dialog.component';

const GENDERS = ['Male', 'Female'];
const RELATIONSHIPS = ['Father', 'Mother', 'Guardian'];

@Component({
  selector: 'app-student-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDividerModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.student ? 'Edit Student' : 'New Student' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>First Name</mat-label>
            <input matInput formControlName="firstName" />
            @if (form.controls.firstName.hasError('required')) {
              <mat-error>First name is required</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Last Name</mat-label>
            <input matInput formControlName="lastName" />
            @if (form.controls.lastName.hasError('required')) {
              <mat-error>Last name is required</mat-error>
            }
          </mat-form-field>
        </div>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Gender</mat-label>
            <mat-select formControlName="gender">
              @for (gender of genders; track gender) {
                <mat-option [value]="gender">{{ gender }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Date of Birth</mat-label>
            <input matInput type="date" formControlName="dateOfBirth" />
          </mat-form-field>
        </div>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Admission Number</mat-label>
            <input matInput formControlName="admissionNumber" />
            @if (form.controls.admissionNumber.hasError('required')) {
              <mat-error>Admission number is required</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Class</mat-label>
            <mat-select formControlName="schoolClassId">
              @for (schoolClass of data.classes; track schoolClass.id) {
                <mat-option [value]="schoolClass.id">
                  {{ schoolClass.name }} ({{ schoolClass.schoolSection }})
                </mat-option>
              }
            </mat-select>
            @if (form.controls.schoolClassId.hasError('required')) {
              <mat-error>Class is required</mat-error>
            }
          </mat-form-field>
        </div>

        <mat-divider class="section-divider"></mat-divider>
        <h3 class="sub-heading">Parent / Guardian</h3>

        <div formGroupName="parent">
          <div class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>First Name</mat-label>
              <input matInput formControlName="firstName" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Last Name</mat-label>
              <input matInput formControlName="lastName" />
            </mat-form-field>
          </div>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" />
            @if (form.get('parent.email')?.hasError('email')) {
              <mat-error>Enter a valid email</mat-error>
            }
          </mat-form-field>
          <div class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Phone</mat-label>
              <input matInput formControlName="phone" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Relationship</mat-label>
              <mat-select formControlName="relationship">
                @for (relationship of relationships; track relationship) {
                  <mat-option [value]="relationship">{{ relationship }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [
    `
      mat-dialog-content {
        max-height: 70vh;
      }
      .section-divider {
        margin: 8px 0 16px;
      }
      .sub-heading {
        margin: 0 0 12px;
        font-size: 1rem;
      }
    `,
  ],
})
export class StudentDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly data = inject<{ student?: Student; classes: SchoolClass[] }>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<StudentDialogComponent>);

  readonly genders = GENDERS;
  readonly relationships = RELATIONSHIPS;
  private readonly parent = this.data.student?.parents?.[0];

  readonly form = this.fb.group({
    firstName: [this.data.student?.firstName ?? '', [Validators.required]],
    lastName: [this.data.student?.lastName ?? '', [Validators.required]],
    gender: [this.data.student?.gender ?? 'Male'],
    dateOfBirth: [this.data.student?.dateOfBirth ?? ''],
    admissionNumber: [this.data.student?.admissionNumber ?? '', [Validators.required]],
    schoolClassId: this.fb.control<string | null>(
      this.data.student?.schoolClassId ?? null,
      Validators.required,
    ),
    parent: this.fb.group({
      firstName: [this.parent?.firstName ?? ''],
      lastName: [this.parent?.lastName ?? ''],
      email: [this.parent?.email ?? '', [Validators.email]],
      phone: [this.parent?.phone ?? ''],
      relationship: [this.parent?.relationship ?? 'Father'],
    }),
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.dialogRef.close(this.form.getRawValue() as StudentRequest);
  }
}

@Component({
  selector: 'app-link-parent-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Link Parent Account</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Parent Email</mat-label>
          <input matInput type="email" formControlName="email" />
          @if (form.controls.email.hasError('required')) {
            <mat-error>Email is required</mat-error>
          } @else if (form.controls.email.hasError('email')) {
            <mat-error>Enter a valid email</mat-error>
          }
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Link</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class LinkParentDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly dialogRef = inject(MatDialogRef<LinkParentDialogComponent>);

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const request: LinkParentRequest = { email: this.form.getRawValue().email };
    this.dialogRef.close(request);
  }
}

@Component({
  selector: 'app-students',
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  templateUrl: './students.component.html',
  styleUrl: './students.component.scss',
})
export class StudentsComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly students = signal<Student[]>([]);
  readonly classes = signal<SchoolClass[]>([]);
  readonly loading = signal(false);
  readonly classFilter = signal<string | null>(null);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly pagedStudents = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.students().slice(start, start + this.pageSize());
  });

  readonly columns = [
    'admissionNumber',
    'name',
    'gender',
    'className',
    'parents',
    'actions',
  ];

  ngOnInit(): void {
    this.admin.getClasses().subscribe({
      next: (classes) => this.classes.set(classes),
      error: () => this.error('Could not load classes.'),
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.admin.getStudents(this.classFilter() ?? undefined).subscribe({
      next: (students) => {
        this.students.set(students);
        this.pageIndex.set(0);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load students.');
      },
    });
  }

  onClassFilterChange(classId: string | null): void {
    this.classFilter.set(classId);
    this.load();
  }

  onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  onSearch(term: string): void {
    this.loading.set(true);
    this.admin.getStudents(this.classFilter() ?? undefined, term || undefined).subscribe({
      next: (students) => {
        this.students.set(students);
        this.pageIndex.set(0);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not search students.');
      },
    });
  }

  create(): void {
    const ref = this.dialog.open(StudentDialogComponent, {
      width: '640px',
      data: { classes: this.classes() },
    });
    ref.afterClosed().subscribe((request: StudentRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.createStudent(request).subscribe({
        next: (student) => {
          this.load();
          if (student.parentAccountCreated && student.temporaryPassword) {
            this.dialog.open(PasswordDialogComponent, {
              width: '440px',
              data: {
                title: 'Parent Account Created',
                message: `A parent account was created for ${student.admissionNumber}. Temporary password:`,
                password: student.temporaryPassword,
              },
            });
          } else {
            this.snackBar.open('Student enrolled.', 'Dismiss', { duration: 3000 });
          }
        },
        error: () => this.error('Could not enrol student.'),
      });
    });
  }

  edit(student: Student): void {
    const ref = this.dialog.open(StudentDialogComponent, {
      width: '640px',
      data: { student, classes: this.classes() },
    });
    ref.afterClosed().subscribe((request: StudentRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.updateStudent(student.id, request).subscribe({
        next: () => {
          this.snackBar.open('Student updated.', 'Dismiss', { duration: 3000 });
          this.load();
        },
        error: () => this.error('Could not update student.'),
      });
    });
  }

  linkParent(student: Student): void {
    const ref = this.dialog.open(LinkParentDialogComponent, { width: '440px' });
    ref.afterClosed().subscribe((request: LinkParentRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.linkParent(student.id, request).subscribe({
        next: (updated) => {
          this.load();
          if (updated.parentAccountCreated && updated.temporaryPassword) {
            this.dialog.open(PasswordDialogComponent, {
              width: '440px',
              data: {
                title: 'Parent Account Created',
                message: `A parent account was created for ${updated.admissionNumber}. Temporary password:`,
                password: updated.temporaryPassword,
              },
            });
          } else {
            this.snackBar.open('Parent linked.', 'Dismiss', { duration: 3000 });
          }
        },
        error: () => this.error('Could not link parent.'),
      });
    });
  }

  delete(student: Student): void {
    openConfirm(this.dialog, {
      title: 'Delete Student',
      message: `Delete ${student.firstName} ${student.lastName} (${student.admissionNumber})? This also removes their scores and results.`,
      confirmText: 'Delete',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
          return;
        }
        this.admin.deleteStudent(student.id).subscribe({
          next: () => {
            this.snackBar.open('Student deleted.', 'Dismiss', { duration: 3000 });
            this.load();
          },
          error: () => this.error('Could not delete student.'),
        });
      });
  }

  parentsLabel(student: Student): string {
    if (!student.parents || student.parents.length === 0) {
      return '—';
    }
    return student.parents
      .map((p) => `${p.firstName} ${p.lastName}`.trim() || p.email)
      .join(', ');
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}
