import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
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
import { TeacherService } from '../../../core/services/teacher.service';
import { SchoolClass, Student, StudentRequest } from '../../../core/models';
import { openConfirm } from '../../../shared/confirm-dialog/confirm-dialog.component';
import { PasswordDialogComponent } from '../../../shared/password-dialog/password-dialog.component';

const GENDERS = ['Male', 'Female'];
const RELATIONSHIPS = ['Father', 'Mother', 'Guardian'];

@Component({
  selector: 'app-teacher-student-dialog',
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
    <h2 mat-dialog-title>New Student</h2>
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

        <mat-divider></mat-divider>
        <p class="parent-heading">Parent / Guardian (optional)</p>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Parent First Name</mat-label>
            <input matInput formControlName="parentFirstName" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Parent Last Name</mat-label>
            <input matInput formControlName="parentLastName" />
          </mat-form-field>
        </div>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Parent Email</mat-label>
            <input matInput type="email" formControlName="parentEmail" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Parent Phone</mat-label>
            <input matInput formControlName="parentPhone" />
          </mat-form-field>
        </div>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Relationship</mat-label>
          <mat-select formControlName="relationship">
            @for (relationship of relationships; track relationship) {
              <mat-option [value]="relationship">{{ relationship }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [
    `
      .parent-heading {
        margin: 4px 0 12px;
        font-weight: 600;
      }
    `,
  ],
})
export class TeacherStudentDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly data = inject<{ classes: SchoolClass[] }>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<TeacherStudentDialogComponent>);

  readonly genders = GENDERS;
  readonly relationships = RELATIONSHIPS;

  readonly form = this.fb.group({
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    gender: ['Male', [Validators.required]],
    dateOfBirth: ['', [Validators.required]],
    admissionNumber: ['', [Validators.required]],
    schoolClassId: ['', [Validators.required]],
    parentFirstName: [''],
    parentLastName: [''],
    parentEmail: [''],
    parentPhone: [''],
    relationship: ['Guardian'],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const hasParent = !!value.parentFirstName || !!value.parentEmail || !!value.parentPhone;
    const request: StudentRequest = {
      firstName: value.firstName,
      lastName: value.lastName,
      gender: value.gender,
      dateOfBirth: value.dateOfBirth,
      admissionNumber: value.admissionNumber,
      schoolClassId: value.schoolClassId,
      parent: hasParent
        ? {
            firstName: value.parentFirstName,
            lastName: value.parentLastName,
            email: value.parentEmail,
            phone: value.parentPhone,
            relationship: value.relationship,
          }
        : undefined,
    };
    this.dialogRef.close(request);
  }
}

@Component({
  selector: 'app-teacher-students',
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
  template: `
    <div class="page-header">
      <h1>Students</h1>
      <button mat-flat-button color="primary" (click)="create()" [disabled]="classes().length === 0">
        <mat-icon>add</mat-icon>
        New Student
      </button>
    </div>

    <mat-card>
      <mat-card-content>
        <div class="filter-row">
          <mat-form-field appearance="outline">
            <mat-label>Filter by Class</mat-label>
            <mat-select [value]="classFilter()" (selectionChange)="onClassChange($event.value)">
              <mat-option value="">All My Classes</mat-option>
              @for (schoolClass of classes(); track schoolClass.id) {
                <mat-option [value]="schoolClass.id">{{ schoolClass.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>

        @if (loading()) {
          <div class="spinner-container"><mat-spinner diameter="36"></mat-spinner></div>
        } @else {
          <div class="table-container">
            <table mat-table [dataSource]="students()" class="mat-elevation-z1">
              <ng-container matColumnDef="admissionNumber">
                <th mat-header-cell *matHeaderCellDef>Admission No.</th>
                <td mat-cell *matCellDef="let row">{{ row.admissionNumber }}</td>
              </ng-container>
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Name</th>
                <td mat-cell *matCellDef="let row">{{ row.firstName }} {{ row.lastName }}</td>
              </ng-container>
              <ng-container matColumnDef="gender">
                <th mat-header-cell *matHeaderCellDef>Gender</th>
                <td mat-cell *matCellDef="let row">{{ row.gender || '—' }}</td>
              </ng-container>
              <ng-container matColumnDef="schoolClass">
                <th mat-header-cell *matHeaderCellDef>Class</th>
                <td mat-cell *matCellDef="let row">{{ row.schoolClassName || '—' }}</td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let row" class="actions-cell">
                  <button mat-icon-button matTooltip="Remove" color="warn" (click)="remove(row)">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="columns"></tr>
              <tr mat-row *matRowDef="let row; columns: columns"></tr>
            </table>
            @if (students().length === 0) {
              <div class="empty-state">No students found.</div>
            }
          </div>
        }
      </mat-card-content>
    </mat-card>
  `,
})
export class TeacherStudentsComponent implements OnInit {
  private readonly teacher = inject(TeacherService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly students = signal<Student[]>([]);
  readonly classes = signal<SchoolClass[]>([]);
  readonly loading = signal(false);
  readonly classFilter = signal<string>('');

  readonly columns = ['admissionNumber', 'name', 'gender', 'schoolClass', 'actions'];

  ngOnInit(): void {
    this.teacher.getClasses().subscribe({
      next: (classes) => this.classes.set(classes),
      error: () => this.error('Could not load classes.'),
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.teacher.getStudents(this.classFilter() || undefined).subscribe({
      next: (students) => {
        this.students.set(students);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load students.');
      },
    });
  }

  onClassChange(classId: string): void {
    this.classFilter.set(classId);
    this.load();
  }

  create(): void {
    const ref = this.dialog.open(TeacherStudentDialogComponent, {
      width: '640px',
      data: { classes: this.classes() },
    });
    ref.afterClosed().subscribe((request: StudentRequest | undefined) => {
      if (!request) {
        return;
      }
      this.teacher.createStudent(request).subscribe({
        next: (student) => {
          this.load();
          if (student.parentAccountCreated && student.temporaryPassword) {
            this.dialog.open(PasswordDialogComponent, {
              width: '420px',
              data: {
                title: 'Parent Account Created',
                message: `Temporary password for ${student.firstName} ${student.lastName}'s parent:`,
                password: student.temporaryPassword,
              },
            });
          } else {
            this.snackBar.open('Student added.', 'Dismiss', { duration: 3000 });
          }
        },
        error: () => this.error('Could not add student.'),
      });
    });
  }

  remove(student: Student): void {
    openConfirm(this.dialog, {
      title: 'Remove Student',
      message: `Remove ${student.firstName} ${student.lastName}? Their scores and results will also be deleted.`,
      confirmText: 'Remove',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
          return;
        }
        this.teacher.deleteStudent(student.id).subscribe({
          next: () => {
            this.snackBar.open('Student removed.', 'Dismiss', { duration: 3000 });
            this.load();
          },
          error: () => this.error('Could not remove student.'),
        });
      });
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}
