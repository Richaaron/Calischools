import { Component, inject } from '@angular/core';
import { Clipboard } from '@angular/cdk/clipboard';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface PasswordDialogData {
  title: string;
  message: string;
  password: string;
}

@Component({
  selector: 'app-password-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <p class="pw-message">{{ data.message }}</p>
      <div class="pw-box">
        <code>{{ data.password }}</code>
        <button mat-icon-button matTooltip="Copy" (click)="copy()">
          <mat-icon>content_copy</mat-icon>
        </button>
      </div>
      <p class="pw-note">Share this password securely. The user must change it on first login.</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-flat-button color="primary" (click)="dialogRef.close()">Done</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      .pw-message {
        margin: 0 0 12px;
      }
      .pw-box {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 8px 8px 8px 16px;
        border: 1px dashed var(--mat-sys-outline, #999);
        border-radius: 8px;
        background: var(--mat-sys-surface-container, #f5f5f5);
      }
      .pw-box code {
        font-size: 1.2rem;
        font-weight: 700;
        letter-spacing: 1px;
      }
      .pw-note {
        margin: 12px 0 0;
        font-size: 0.8rem;
        color: var(--mat-sys-on-surface-variant);
      }
    `,
  ],
})
export class PasswordDialogComponent {
  readonly data = inject<PasswordDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<PasswordDialogComponent>);
  private readonly clipboard = inject(Clipboard);
  private readonly snackBar = inject(MatSnackBar);

  copy(): void {
    this.clipboard.copy(this.data.password);
    this.snackBar.open('Password copied to clipboard.', 'Dismiss', { duration: 2500 });
  }
}
