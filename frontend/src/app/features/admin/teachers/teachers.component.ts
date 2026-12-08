import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService } from '../../../core/services/admin.service';
import { Teacher, TeacherAssignment, TeacherRequest } from '../../../core/models';
import { openConfirm } from '../../../shared/confirm-dialog/confirm-dialog.component';
import { PasswordDialogComponent } from '../../../shared/password-dialog/password-dialog.component';

@Component({
  selector: 'app-teacher-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data?.teacher ? 'Edit Teacher' : 'New Teacher' }}</h2>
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
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email</mat-label>
          <input matInput type="email" formControlName="email" />
          @if (form.controls.email.hasError('required')) {
            <mat-error>Email is required</mat-error>
          } @else if (form.controls.email.hasError('email')) {
            <mat-error>Enter a valid email</mat-error>
          }
        </mat-form-field>
        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Phone</mat-label>
            <input matInput formControlName="phone" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Staff ID</mat-label>
            <input matInput formControlName="staffId" />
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
export class TeacherDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly data = inject<{ teacher?: Teacher }>(MAT_DIALOG_DATA, { optional: true });
  private readonly dialogRef = inject(MatDialogRef<TeacherDialogComponent>);

  readonly form = this.fb.group({
    firstName: [this.data?.teacher?.firstName ?? '', [Validators.required]],
    lastName: [this.data?.teacher?.lastName ?? '', [Validators.required]],
    email: [this.data?.teacher?.email ?? '', [Validators.required, Validators.email]],
    phone: [this.data?.teacher?.phone ?? ''],
    staffId: [this.data?.teacher?.staffId ?? ''],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.dialogRef.close(this.form.getRawValue() as TeacherRequest);
  }
}

@Component({
  selector: 'app-teachers',
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  templateUrl: './teachers.component.html',
  styleUrl: './teachers.component.scss',
})
export class TeachersComponent implements OnInit {
  private readonly admin = inject(AdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly teachers = signal<Teacher[]>([]);
  readonly assignments = signal<Map<string, TeacherAssignment>>(new Map());
  readonly loading = signal(false);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly pagedTeachers = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.teachers().slice(start, start + this.pageSize());
  });

  readonly columns = ['staffId', 'name', 'role', 'email', 'phone', 'actions'];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      teachers: this.admin.getTeachers(),
      assignments: this.admin.getTeacherAssignments(),
    }).subscribe({
      next: ({ teachers, assignments }) => {
        this.teachers.set(teachers);
        this.assignments.set(new Map(assignments.map((a) => [a.teacherId, a])));
        this.pageIndex.set(0);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error('Could not load teachers.');
      },
    });
  }

  roleFor(teacherId: string): string {
    const assignment = this.assignments().get(teacherId);
    const isForm = !!assignment && assignment.formClasses.length > 0;
    const isSubject = !!assignment && assignment.subjectClasses.length > 0;
    if (isForm && isSubject) {
      return 'Dual Role';
    }
    if (isForm) {
      return 'Form Teacher';
    }
    if (isSubject) {
      return 'Subject Teacher';
    }
    return '—';
  }

  onPage(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  create(): void {
    const ref = this.dialog.open(TeacherDialogComponent, { width: '520px' });
    ref.afterClosed().subscribe((request: TeacherRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.createTeacher(request).subscribe({
        next: (created) => {
          this.load();
          this.showPassword(
            'Teacher Created',
            `Temporary password for ${created.firstName} ${created.lastName}:`,
            created.temporaryPassword,
          );
        },
        error: () => this.error('Could not create teacher.'),
      });
    });
  }

  edit(teacher: Teacher): void {
    const ref = this.dialog.open(TeacherDialogComponent, { width: '520px', data: { teacher } });
    ref.afterClosed().subscribe((request: TeacherRequest | undefined) => {
      if (!request) {
        return;
      }
      this.admin.updateTeacher(teacher.id, request).subscribe({
        next: () => {
          this.snackBar.open('Teacher updated.', 'Dismiss', { duration: 3000 });
          this.load();
        },
        error: () => this.error('Could not update teacher.'),
      });
    });
  }

  resetPassword(teacher: Teacher): void {
    openConfirm(this.dialog, {
      title: 'Reset Password',
      message: `Reset the password for ${teacher.firstName} ${teacher.lastName}?`,
      confirmText: 'Reset',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
          return;
        }
        this.admin.resetTeacherPassword(teacher.id).subscribe({
          next: (response) => {
            this.showPassword(
              'Password Reset',
              `New temporary password for ${teacher.firstName} ${teacher.lastName}:`,
              response.temporaryPassword,
            );
          },
          error: () => this.error('Could not reset password.'),
        });
      });
  }

  delete(teacher: Teacher): void {
    openConfirm(this.dialog, {
      title: 'Delete Teacher',
      message: `Delete ${teacher.firstName} ${teacher.lastName}? Their login account will also be removed and any class-subject assignments unassigned.`,
      confirmText: 'Delete',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (!confirmed) {
          return;
        }
        this.admin.deleteTeacher(teacher.id).subscribe({
          next: () => {
            this.snackBar.open('Teacher deleted.', 'Dismiss', { duration: 3000 });
            this.load();
          },
          error: () => this.error('Could not delete teacher.'),
        });
      });
  }

  private showPassword(title: string, message: string, password: string): void {
    this.dialog.open(PasswordDialogComponent, {
      width: '420px',
      data: { title, message, password },
    });
  }

  private error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { duration: 5000 });
  }
}
