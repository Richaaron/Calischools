import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { TeacherService } from '../../../core/services/teacher.service';
import { TeacherProfile } from '../../../core/models';
import { HeroArtComponent } from '../../../shared/hero-art/hero-art.component';

@Component({
  selector: 'app-teacher-dashboard',
  imports: [RouterLink, MatCardModule, MatIconModule, HeroArtComponent],
  template: `
    <section class="dash-hero">
      <app-hero-art />
      <div class="dash-hero-text">
        <span class="dash-eyebrow">Teacher</span>
        <h1>Welcome{{ profile() ? ', ' + profile()!.firstName : '' }}</h1>
        <p>Capture assessment and exam scores, then complete form-class ratings for your classes.</p>
      </div>
    </section>

    @if (profile(); as p) {
      <mat-card class="profile-card">
        <mat-card-content>
          <div class="profile-row">
            <mat-icon color="primary">badge</mat-icon>
            <div>
              <div class="profile-name">{{ p.firstName }} {{ p.lastName }}</div>
              <div class="profile-meta">{{ p.email }} &bull; Staff ID: {{ p.staffId || '—' }}</div>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    }

    <div class="grid-cards">
      <mat-card class="stat-card dashboard-link" routerLink="/teacher/score-entry">
        <mat-card-content>
          <div class="link-icon"><mat-icon>edit_note</mat-icon></div>
          <h3>Score Entry</h3>
          <p>Record 1st CA, 2nd CA and exam scores for the subjects you teach.</p>
        </mat-card-content>
      </mat-card>

      <mat-card class="stat-card dashboard-link" routerLink="/teacher/form-class">
        <mat-card-content>
          <div class="link-icon"><mat-icon>checklist</mat-icon></div>
          <h3>Form Class</h3>
          <p>Record affective and psychomotor ratings for your form class.</p>
        </mat-card-content>
      </mat-card>

      <mat-card class="stat-card dashboard-link" routerLink="/teacher/students">
        <mat-card-content>
          <div class="link-icon"><mat-icon>groups</mat-icon></div>
          <h3>Students</h3>
          <p>Add or remove students in the classes you teach.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .dash-hero {
        position: relative;
        overflow: hidden;
        min-height: 180px;
        margin-bottom: 24px;
        border-radius: 22px;
        display: flex;
        align-items: center;
        padding: 28px 32px;
        color: #eef3ff;
        background: radial-gradient(120% 140% at 15% 10%, rgba(255, 255, 255, 0.16), transparent 55%),
          var(--app-hero-bg);
        box-shadow: var(--app-shadow-lg);
      }
      .dash-hero-text {
        position: relative;
        z-index: 2;
        max-width: 520px;
      }
      .dash-eyebrow {
        display: inline-block;
        font-size: 0.72rem;
        letter-spacing: 2px;
        text-transform: uppercase;
        color: #9fb6f2;
        margin-bottom: 6px;
      }
      .dash-hero h1 {
        margin: 0 0 6px;
        font-size: clamp(1.6rem, 2.4vw, 2.1rem);
        font-weight: 800;
      }
      .dash-hero p {
        margin: 0;
        color: #c4d2f5;
      }
      .profile-card {
        margin-bottom: 20px;
      }
      .profile-row {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .profile-name {
        font-size: 1.15rem;
        font-weight: 600;
      }
      .profile-meta {
        color: var(--mat-sys-on-surface-variant);
        font-size: 0.85rem;
      }
      .dashboard-link {
        cursor: pointer;
        transition: box-shadow 0.22s ease, transform 0.22s ease, border-color 0.22s ease;
        border: 1px solid transparent;
      }
      .dashboard-link:hover {
        box-shadow: 0 14px 30px rgba(20, 44, 110, 0.16);
        transform: translateY(-4px);
        border-color: rgba(47, 107, 255, 0.25);
      }
      .link-icon {
        width: 48px;
        height: 48px;
        display: grid;
        place-items: center;
        border-radius: 14px;
        background: linear-gradient(145deg, #eaf1ff 0%, #cfddff 100%);
        color: #1240b8;
        margin-bottom: 12px;
        box-shadow: 0 6px 14px rgba(23, 70, 201, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9);
      }
      .link-icon mat-icon {
        font-size: 26px;
        width: 26px;
        height: 26px;
      }
      .dashboard-link h3 {
        margin: 0 0 4px;
        font-size: 1.05rem;
      }
      .dashboard-link p {
        margin: 0;
        color: var(--mat-sys-on-surface-variant);
        font-size: 0.85rem;
      }
    `,
  ],
})
export class TeacherDashboardComponent implements OnInit {
  private readonly teacher = inject(TeacherService);

  readonly profile = signal<TeacherProfile | null>(null);

  ngOnInit(): void {
    this.teacher.getProfile().subscribe({
      next: (profile) => this.profile.set(profile),
    });
  }
}
