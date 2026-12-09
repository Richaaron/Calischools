import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, MatButtonModule],
  template: `
    <div class="not-found">
      <svg
        class="nf-art"
        viewBox="0 0 240 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Graduation cap above an open book"
      >
        <!-- Ground shadow -->
        <ellipse cx="120" cy="170" rx="88" ry="14" fill="#dfe8ff" />

        <!-- Soft halo -->
        <circle cx="120" cy="84" r="66" fill="#eef3ff" />

        <!-- Open book -->
        <path d="M120 118 C98 104 62 104 44 114 L44 158 C62 150 98 150 120 162 Z" fill="#2f6bff" />
        <path d="M120 118 C142 104 178 104 196 114 L196 158 C178 150 142 150 120 162 Z" fill="#1240b8" />
        <line x1="120" y1="118" x2="120" y2="162" stroke="#0c1840" stroke-width="3" opacity="0.45" />

        <!-- Graduation cap -->
        <polygon points="120,50 168,74 120,98 72,74" fill="#0c1840" />
        <rect x="114" y="90" width="12" height="26" rx="3" fill="#0c1840" />
        <line x1="168" y1="74" x2="168" y2="94" stroke="#0c1840" stroke-width="4" stroke-linecap="round" />
        <circle cx="168" cy="99" r="5" fill="#f5b301" />

        <!-- Sparkles -->
        <path
          d="M0 -9 Q1.5 -1.5 9 0 Q1.5 1.5 0 9 Q-1.5 1.5 -9 0 Q-1.5 -1.5 0 -9 Z"
          fill="#f5b301"
          transform="translate(58 42)"
        />
        <path
          d="M0 -7 Q1.1 -1.1 7 0 Q1.1 1.1 0 7 Q-1.1 1.1 -7 0 Q-1.1 -1.1 0 -7 Z"
          fill="#2f6bff"
          transform="translate(200 56)"
        />
        <path
          d="M0 -6 Q0.9 -0.9 6 0 Q0.9 0.9 0 6 Q-0.9 0.9 -6 0 Q-0.9 -0.9 0 -6 Z"
          fill="#22b8cf"
          transform="translate(40 106)"
        />
      </svg>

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
      .nf-art {
        width: 220px;
        max-width: 70vw;
        height: auto;
        margin-bottom: 4px;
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
