import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminService } from '../../../core/services/admin.service';
import { AdminStats } from '../../../core/models';
import { HeroArtComponent } from '../../../shared/hero-art/hero-art.component';

interface DashboardLink {
  label: string;
  route: string;
  icon: string;
  description: string;
}

interface StatCard {
  label: string;
  icon: string;
  value: number;
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, MatCardModule, MatIconModule, MatProgressSpinnerModule, HeroArtComponent],
  template: `
    <section class="dash-hero">
      <app-hero-art />
      <div class="dash-hero-text">
        <span class="dash-eyebrow">Administration</span>
        <h1>Admin Dashboard</h1>
        <p>Configure sessions, staff and students — then publish results with confidence.</p>
      </div>
    </section>

    @if (stats(); as s) {
      <div class="grid-cards stats-grid">
        @for (stat of statCards(s); track stat.label) {
          <mat-card class="stat-card">
            <mat-card-content>
              <div class="link-icon"><mat-icon>{{ stat.icon }}</mat-icon></div>
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </mat-card-content>
          </mat-card>
        }
      </div>
      <p class="period-line">
        <mat-icon>event_available</mat-icon>
        Current session <strong>{{ s.currentSession || '—' }}</strong>,
        term <strong>{{ s.currentTerm || '—' }}</strong>
      </p>
    }

    <div class="grid-cards">
      @for (link of links; track link.route) {
        <mat-card class="stat-card dashboard-link" [routerLink]="link.route">
          <mat-card-content>
            <div class="link-icon">
              <mat-icon>{{ link.icon }}</mat-icon>
            </div>
            <h3>{{ link.label }}</h3>
            <p>{{ link.description }}</p>
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [
    `
      .dash-hero {
        position: relative;
        overflow: hidden;
        min-height: 190px;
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
      .stats-grid {
        margin-bottom: 12px;
      }
      .stat-value {
        font-size: 1.9rem;
        font-weight: 800;
        line-height: 1.1;
      }
      .stat-label {
        color: var(--mat-sys-on-surface-variant);
        font-size: 0.85rem;
      }
      .period-line {
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 0 0 20px;
        color: var(--mat-sys-on-surface-variant);
        font-size: 0.9rem;
      }
      .period-line mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    `,
  ],
})
export class AdminDashboardComponent implements OnInit {
  private readonly admin = inject(AdminService);

  readonly stats = signal<AdminStats | null>(null);

  ngOnInit(): void {
    this.admin.getStats().subscribe({
      next: (stats) => this.stats.set(stats),
    });
  }

  statCards(stats: AdminStats): StatCard[] {
    return [
      { label: 'Students', icon: 'groups', value: stats.students },
      { label: 'Teachers', icon: 'person', value: stats.teachers },
      { label: 'Classes', icon: 'class', value: stats.classes },
      { label: 'Subjects', icon: 'menu_book', value: stats.subjects },
    ];
  }

  readonly links: DashboardLink[] = [
    {
      label: 'Academic Sessions',
      route: '/admin/sessions',
      icon: 'event',
      description: 'Create academic sessions and open their terms',
    },
    {
      label: 'Classes',
      route: '/admin/classes',
      icon: 'class',
      description: 'Organise Nursery, Primary and Secondary classes',
    },
    {
      label: 'Subjects',
      route: '/admin/subjects',
      icon: 'menu_book',
      description: 'Define subjects by section and department',
    },
    {
      label: 'Class Subjects',
      route: '/admin/class-subjects',
      icon: 'assignment',
      description: 'Assign subjects — and their teachers — to each class',
    },
    {
      label: 'Grading Scales',
      route: '/admin/grading-scales',
      icon: 'grading',
      description: 'Set the grade bands for every school section',
    },
    {
      label: 'Teachers',
      route: '/admin/teachers',
      icon: 'person',
      description: 'Add teachers, assign roles and reset passwords',
    },
    {
      label: 'Students',
      route: '/admin/students',
      icon: 'groups',
      description: 'Enrol students and link their parents',
    },
    {
      label: 'Results',
      route: '/admin/results',
      icon: 'assessment',
      description: 'Review, publish and export results and report cards',
    },
  ];
}
