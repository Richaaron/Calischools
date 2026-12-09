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
        <defs>
          <linearGradient id="nf-cap" x1="72" y1="50" x2="168" y2="98" gradientUnits="userSpaceOnUse">
            <stop stop-color="#3f77ff" />
            <stop offset="1" stop-color="#1240b8" />
          </linearGradient>
          <linearGradient id="nf-bookL" x1="44" y1="114" x2="120" y2="162" gradientUnits="userSpaceOnUse">
            <stop stop-color="#5b8cff" />
            <stop offset="1" stop-color="#1746c9" />
          </linearGradient>
          <linearGradient id="nf-bookR" x1="196" y1="114" x2="120" y2="162" gradientUnits="userSpaceOnUse">
            <stop stop-color="#2f6bff" />
            <stop offset="1" stop-color="#0f3690" />
          </linearGradient>
          <radialGradient id="nf-shadow" cx="120" cy="172" r="96" gradientUnits="userSpaceOnUse">
            <stop stop-color="#1240b8" stop-opacity="0.16" />
            <stop offset="1" stop-color="#1240b8" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="nf-halo" cx="120" cy="84" r="66" gradientUnits="userSpaceOnUse">
            <stop stop-color="#e6eeff" />
            <stop offset="1" stop-color="#eef3ff" stop-opacity="0" />
          </radialGradient>
        </defs>

        <!-- Ground shadow + halo -->
        <ellipse cx="120" cy="172" rx="96" ry="16" fill="url(#nf-shadow)" />
        <circle cx="120" cy="84" r="66" fill="url(#nf-halo)" />

        <!-- Open book -->
        <path d="M120 118 C98 104 62 104 44 114 L44 158 C62 150 98 150 120 162 Z" fill="url(#nf-bookL)" />
        <path d="M120 118 C142 104 178 104 196 114 L196 158 C178 150 142 150 120 162 Z" fill="url(#nf-bookR)" />
        <line x1="120" y1="118" x2="120" y2="162" stroke="#0c1840" stroke-width="3" opacity="0.45" />
        <g stroke="#dbe6ff" stroke-width="3" stroke-linecap="round" opacity="0.6">
          <line x1="60" y1="128" x2="104" y2="128" />
          <line x1="60" y1="138" x2="98" y2="138" />
          <line x1="136" y1="128" x2="180" y2="128" />
          <line x1="136" y1="138" x2="174" y2="138" />
        </g>

        <!-- Graduation cap -->
        <rect x="114" y="86" width="12" height="26" rx="3" fill="#0f3690" />
        <polygon points="120,50 168,74 120,98 72,74" fill="url(#nf-cap)" />
        <polygon points="72,74 120,98 120,103 72,79" fill="#0b2c78" opacity="0.85" />
        <polygon points="120,98 168,74 168,79 120,103" fill="#0a2568" opacity="0.8" />
        <line x1="168" y1="74" x2="168" y2="94" stroke="#f5b301" stroke-width="4" stroke-linecap="round" />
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
