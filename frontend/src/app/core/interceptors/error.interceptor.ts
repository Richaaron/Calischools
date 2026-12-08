import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';

/**
 * Surfaces unexpected failures (network errors and 5xx responses) globally.
 * Client errors (4xx) are left to the calling component so it can show a
 * contextual message, and 401 is handled by the auth interceptor.
 */
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const snackBar = inject(MatSnackBar);
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      let message: string | null = null;
      if (error.status === 0) {
        message = 'Network error. Please check your connection and try again.';
      } else if (error.status >= 500) {
        message = 'Something went wrong on the server. Please try again.';
      }
      if (message) {
        snackBar.open(message, 'Dismiss', { duration: 6000 });
      }
      return throwError(() => error);
    }),
  );
};
