import { Component } from '@angular/core';

/**
 * Decorative, education-themed SVG artwork for the gradient dashboard heroes.
 *
 * Drawn with layered gradients, offset "thickness" shapes and soft shadows so it
 * reads as a dimensional 3D scene rather than a flat silhouette. Absolutely
 * positioned to the right; the host fades out on its left edge so it never
 * competes with the hero copy.
 */
@Component({
  selector: 'app-hero-art',
  template: `
    <svg
      class="hero-art-svg"
      viewBox="0 0 520 320"
      fill="none"
      preserveAspectRatio="xMaxYMid meet"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ha-board" x1="178" y1="74" x2="322" y2="146" gradientUnits="userSpaceOnUse">
          <stop stop-color="#5b8cff" />
          <stop offset="1" stop-color="#1746c9" />
        </linearGradient>
        <linearGradient id="ha-base" x1="204" y1="120" x2="296" y2="156" gradientUnits="userSpaceOnUse">
          <stop stop-color="#2a5fe0" />
          <stop offset="1" stop-color="#0f3690" />
        </linearGradient>
        <linearGradient id="ha-cover" x1="134" y1="198" x2="250" y2="266" gradientUnits="userSpaceOnUse">
          <stop stop-color="#2f6bff" />
          <stop offset="1" stop-color="#123a9e" />
        </linearGradient>
        <linearGradient id="ha-pageL" x1="140" y1="190" x2="250" y2="254" gradientUnits="userSpaceOnUse">
          <stop stop-color="#ffffff" />
          <stop offset="1" stop-color="#dbe6ff" />
        </linearGradient>
        <linearGradient id="ha-pageR" x1="360" y1="190" x2="250" y2="254" gradientUnits="userSpaceOnUse">
          <stop stop-color="#f2f6ff" />
          <stop offset="1" stop-color="#c9d8ff" />
        </linearGradient>
        <linearGradient id="ha-gold" x1="322" y1="108" x2="322" y2="150" gradientUnits="userSpaceOnUse">
          <stop stop-color="#ffd166" />
          <stop offset="1" stop-color="#f59f00" />
        </linearGradient>
        <linearGradient id="ha-pencil" x1="338" y1="160" x2="452" y2="186" gradientUnits="userSpaceOnUse">
          <stop stop-color="#ffd166" />
          <stop offset="1" stop-color="#f59f00" />
        </linearGradient>
        <radialGradient id="ha-shadow" cx="270" cy="284" r="190" gradientUnits="userSpaceOnUse">
          <stop stop-color="#0a1f52" stop-opacity="0.32" />
          <stop offset="1" stop-color="#0a1f52" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="ha-glow" cx="250" cy="110" r="120" gradientUnits="userSpaceOnUse">
          <stop stop-color="#8fb6ff" stop-opacity="0.45" />
          <stop offset="1" stop-color="#8fb6ff" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Soft light halo behind the cap -->
      <ellipse cx="250" cy="110" rx="130" ry="96" fill="url(#ha-glow)" />

      <!-- Ground shadow -->
      <ellipse cx="270" cy="284" rx="188" ry="28" fill="url(#ha-shadow)" />

      <!-- Dashed journey arc -->
      <path
        d="M60 274 C170 244 330 240 470 150"
        stroke="#ffffff"
        stroke-width="2"
        stroke-dasharray="2 12"
        stroke-linecap="round"
        opacity="0.3"
      />

      <!-- Graduation cap -->
      <polygon points="216,128 284,128 296,152 204,152" fill="url(#ha-base)" />
      <polygon points="250,74 322,110 250,146 178,110" fill="url(#ha-board)" />
      <polygon points="178,110 250,146 250,152 178,116" fill="#0f3690" opacity="0.9" />
      <polygon points="250,146 322,110 322,116 250,152" fill="#0b2c78" opacity="0.85" />
      <circle cx="250" cy="76" r="4.5" fill="#ffd166" />
      <line x1="322" y1="110" x2="322" y2="142" stroke="url(#ha-gold)" stroke-width="4" stroke-linecap="round" />
      <circle cx="322" cy="148" r="6" fill="url(#ha-gold)" />

      <!-- Open book -->
      <path d="M250,214 C212,198 162,198 134,210 L134,262 C162,250 212,250 250,266 Z" fill="url(#ha-cover)" />
      <path d="M250,214 C288,198 338,198 366,210 L366,262 C338,250 288,250 250,266 Z" fill="url(#ha-cover)" opacity="0.82" />
      <path d="M250,206 C214,190 168,190 140,202 L140,250 C168,238 214,238 250,254 Z" fill="url(#ha-pageL)" />
      <path d="M250,206 C286,190 332,190 360,202 L360,250 C332,238 286,238 250,254 Z" fill="url(#ha-pageR)" />
      <line x1="250" y1="206" x2="250" y2="254" stroke="#b9c6e8" stroke-width="3" />
      <g stroke="#9fb0da" stroke-width="3" stroke-linecap="round" opacity="0.75">
        <line x1="164" y1="216" x2="230" y2="216" />
        <line x1="164" y1="228" x2="224" y2="228" />
        <line x1="270" y1="216" x2="336" y2="216" />
        <line x1="270" y1="228" x2="330" y2="228" />
      </g>

      <!-- Pencil -->
      <g transform="rotate(-28 392 176)" style="filter: drop-shadow(0 10px 12px rgba(10, 31, 82, 0.25))">
        <rect x="338" y="160" width="106" height="24" rx="8" fill="url(#ha-pencil)" />
        <rect x="338" y="160" width="18" height="24" rx="8" fill="#e08c00" />
        <polygon points="444,160 478,172 444,184" fill="#f7d9a0" />
        <polygon points="470,169 478,172 470,175" fill="#33406b" />
      </g>

      <!-- Sparkles -->
      <g>
        <path
          d="M0 -10 Q1.6 -1.6 10 0 Q1.6 1.6 0 10 Q-1.6 1.6 -10 0 Q-1.6 -1.6 0 -10 Z"
          fill="#ffd166"
          transform="translate(150 74)"
        />
        <path
          d="M0 -7 Q1.1 -1.1 7 0 Q1.1 1.1 0 7 Q-1.1 1.1 -7 0 Q-1.1 -1.1 0 -7 Z"
          fill="#46d3e6"
          transform="translate(428 72)"
        />
        <path
          d="M0 -6 Q0.9 -0.9 6 0 Q0.9 0.9 0 6 Q-0.9 0.9 -6 0 Q-0.9 -0.9 0 -6 Z"
          fill="#9fc0ff"
          transform="translate(196 44)"
        />
        <path
          d="M0 -5 Q0.8 -0.8 5 0 Q0.8 0.8 0 5 Q-0.8 0.8 -5 0 Q-0.8 -0.8 0 -5 Z"
          fill="#ffd166"
          transform="translate(392 236)"
        />
      </g>

      <!-- Floating dots -->
      <g fill="#bcd0fb" opacity="0.5">
        <circle cx="90" cy="140" r="5" />
        <circle cx="470" cy="238" r="8" />
        <circle cx="150" cy="250" r="4" />
        <circle cx="486" cy="60" r="4" />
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
        width: min(56%, 620px);
        pointer-events: none;
        overflow: hidden;
        opacity: 0.96;
        -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 40%);
        mask-image: linear-gradient(to right, transparent 0%, #000 40%);
      }
      .hero-art-svg {
        display: block;
        width: 100%;
        height: 100%;
      }
      @media (max-width: 720px) {
        :host {
          opacity: 0.6;
          width: 80%;
        }
      }
    `,
  ],
})
export class HeroArtComponent {}
