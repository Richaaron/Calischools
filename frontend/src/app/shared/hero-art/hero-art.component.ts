import { Component } from '@angular/core';

/**
 * Decorative, education-themed SVG artwork for gradient hero banners.
 *
 * Rendered with `currentColor` at low opacity so it reads as a subtle backdrop
 * on the dark hero gradients. Absolutely positioned; the host fades out on its
 * left edge so it never competes with the hero copy.
 */
@Component({
  selector: 'app-hero-art',
  template: `
    <svg
      class="hero-art-svg"
      viewBox="0 0 520 300"
      fill="none"
      preserveAspectRatio="xMaxYMid meet"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <!-- Dotted journey arc -->
      <path
        d="M40 262 C150 214 300 208 452 118"
        stroke="currentColor"
        stroke-width="2"
        stroke-dasharray="2 11"
        stroke-linecap="round"
        opacity="0.32"
      />

      <!-- Graduation cap -->
      <g opacity="0.3">
        <polygon points="150,58 206,84 150,110 94,84" fill="currentColor" />
        <rect x="144" y="102" width="12" height="30" rx="3" fill="currentColor" />
        <line
          x1="206"
          y1="84"
          x2="206"
          y2="104"
          stroke="currentColor"
          stroke-width="4"
          stroke-linecap="round"
        />
        <circle cx="206" cy="109" r="4.5" fill="currentColor" />
      </g>

      <!-- Open book -->
      <g opacity="0.22">
        <path d="M272 118 C242 98 182 98 152 114 L152 202 C182 186 242 186 272 206 Z" fill="currentColor" />
        <path
          d="M272 118 C302 98 362 98 392 114 L392 202 C362 186 302 186 272 206 Z"
          fill="currentColor"
          opacity="0.6"
        />
        <line x1="272" y1="118" x2="272" y2="206" stroke="currentColor" stroke-width="4" />
        <line x1="176" y1="128" x2="250" y2="128" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.5" />
        <line x1="176" y1="142" x2="250" y2="142" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.5" />
        <line x1="296" y1="128" x2="370" y2="128" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.5" />
        <line x1="296" y1="142" x2="370" y2="142" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.5" />
      </g>

      <!-- Pencil -->
      <g opacity="0.3" transform="rotate(26 356 178)">
        <rect x="312" y="165" width="118" height="26" rx="6" fill="currentColor" />
        <polygon points="430,165 466,178 430,191" fill="currentColor" />
        <rect x="312" y="165" width="22" height="26" rx="6" fill="currentColor" opacity="0.65" />
      </g>

      <!-- Sparkles -->
      <g fill="currentColor" opacity="0.5">
        <path
          d="M0 -10 Q1.6 -1.6 10 0 Q1.6 1.6 0 10 Q-1.6 1.6 -10 0 Q-1.6 -1.6 0 -10 Z"
          transform="translate(432 66)"
        />
        <path
          d="M0 -7 Q1.1 -1.1 7 0 Q1.1 1.1 0 7 Q-1.1 1.1 -7 0 Q-1.1 -1.1 0 -7 Z"
          transform="translate(488 150)"
        />
        <path
          d="M0 -6 Q0.9 -0.9 6 0 Q0.9 0.9 0 6 Q-0.9 0.9 -6 0 Q-0.9 -0.9 0 -6 Z"
          transform="translate(120 40)"
        />
        <path
          d="M0 -5 Q0.8 -0.8 5 0 Q0.8 0.8 0 5 Q-0.8 0.8 -5 0 Q-0.8 -0.8 0 -5 Z"
          transform="translate(360 250)"
        />
      </g>

      <!-- Floating dots -->
      <g fill="currentColor" opacity="0.22">
        <circle cx="72" cy="120" r="6" />
        <circle cx="470" cy="228" r="9" />
        <circle cx="146" cy="238" r="4.5" />
        <circle cx="500" cy="52" r="4" />
      </g>
    </svg>
  `,
  styles: [
    `
      :host {
        position: absolute;
        top: 0;
        right: 0;
        height: 100%;
        width: min(58%, 620px);
        color: #ffffff;
        pointer-events: none;
        overflow: hidden;
        -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 42%);
        mask-image: linear-gradient(to right, transparent 0%, #000 42%);
      }
      .hero-art-svg {
        display: block;
        width: 100%;
        height: 100%;
      }
      @media (max-width: 720px) {
        :host {
          opacity: 0.55;
          width: 80%;
        }
      }
    `,
  ],
})
export class HeroArtComponent {}
