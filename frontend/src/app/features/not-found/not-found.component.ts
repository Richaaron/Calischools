import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="not-found">
      <mat-icon class="nf-icon">explore_off</mat-icon>
      <h1>404 &mdash; Page not found</h1>
      <p>The page you are looking for does not exist or has moved.</p>
      <a mat-flat-button color="primary" routerLink="/">Back to start</a>
    </div>
  `,
  styles: [
    `
      .not-found {
        min-height: 60vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 8px;
        padding: 40px 16px;
      }
      .nf-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: var(--mat-sys-on-surface-variant);
      }
      h1 {
        margin: 0;
        font-size: 1.4rem;
      }
      p {
        margin: 0 0 12px;
        color: var(--mat-sys-on-surface-variant);
      }
    `,
  ],
})
export class NotFoundComponent {}
