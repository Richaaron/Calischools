import { Component, input } from '@angular/core';

/**
 * Cali Schools brand mark: a graduation cap above ascending bars, representing
 * education and rising results. Rendered as inline SVG using `currentColor`, so
 * it adapts to any background (dark toolbar, light cards, etc.).
 */
@Component({
  selector: 'app-logo',
  template: `
    <svg
      class="logo"
      viewBox="0 0 100 100"
      role="img"
      [attr.aria-label]="ariaLabel()"
      xmlns="http://www.w3.org/2000/svg"
    >
      <!-- Mortarboard cap -->
      <polygon points="50,10 86,27 50,44 14,27" fill="currentColor" />
      <!-- Tassel -->
      <line
        x1="86"
        y1="27"
        x2="86"
        y2="38"
        stroke="currentColor"
        stroke-width="3.5"
        stroke-linecap="round"
      />
      <circle cx="86" cy="41.5" r="3.4" fill="currentColor" />
      <!-- Ascending result bars -->
      <rect x="27" y="78" width="13" height="16" rx="3" fill="currentColor" />
      <rect x="44" y="66" width="13" height="28" rx="3" fill="currentColor" />
      <rect x="61" y="54" width="13" height="40" rx="3" fill="currentColor" />
    </svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        line-height: 0;
      }
      .logo {
        width: 100%;
        height: 100%;
        display: block;
      }
    `,
  ],
})
export class LogoComponent {
  readonly ariaLabel = input('Cali Schools');
}
