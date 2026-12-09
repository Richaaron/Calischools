import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';
import { Role } from '../../../core/models';
import { defaultRouteFor } from '../../../core/guards/role.guard';
import { ChangePasswordComponent } from '../change-password/change-password.component';
import { LogoComponent } from '../../../shared/logo/logo.component';
import { HeroArtComponent } from '../../../shared/hero-art/hero-art.component';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    LogoComponent,
    HeroArtComponent,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly loading = signal(false);
  readonly hidePassword = signal(true);
  readonly year = new Date().getFullYear();

  readonly form = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  togglePassword(): void {
    this.hidePassword.update((value) => !value);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: (response) => {
        this.loading.set(false);
        if (response.mustChangePassword) {
          const ref = this.dialog.open(ChangePasswordComponent, {
            width: '440px',
            disableClose: true,
            data: { forced: true },
          });
          ref.afterClosed().subscribe(() => this.navigateByRole(response.role));
        } else {
          this.navigateByRole(response.role);
        }
      },
      error: (error: HttpErrorResponse) => {
        this.loading.set(false);
        const message =
          error.status === 401
            ? 'Invalid username or password.'
            : 'Unable to sign in. Please try again.';
        this.snackBar.open(message, 'Dismiss', { duration: 5000 });
      },
    });
  }

  private navigateByRole(role: Role): void {
    this.router.navigate([defaultRouteFor(role)]);
  }
}
