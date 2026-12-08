import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ParentService } from '../../../core/services/parent.service';
import { Child } from '../../../core/models';
import { BabylonSceneComponent } from '../../../shared/babylon-scene/babylon-scene.component';

@Component({
  selector: 'app-parent-dashboard',
  imports: [
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    BabylonSceneComponent,
  ],
  template: `
    <section class="dash-hero">
      <app-babylon-scene scene="orbit" />
      <div class="dash-hero-text">
        <span class="dash-eyebrow">Parent</span>
        <h1>My Children</h1>
        <p>Follow published results and report cards for each child.</p>
      </div>
    </section>

    @if (loading()) {
      <div class="spinner-container"><mat-spinner diameter="36"></mat-spinner></div>
    } @else if (children().length === 0) {
      <div class="empty-state">No children are linked to your account yet.</div>
    } @else {
      <div class="grid-cards">
        @for (child of children(); track child.id) {
          <mat-card class="child-card">
            <mat-card-header>
              <div class="avatar" mat-card-avatar>
                <mat-icon>person</mat-icon>
              </div>
              <mat-card-title>{{ child.firstName }} {{ child.lastName }}</mat-card-title>
              <mat-card-subtitle>{{ child.admissionNumber }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <p class="child-meta">
                <mat-icon>class</mat-icon>
                {{ child.schoolClassName }} &bull; {{ child.schoolSection }}
              </p>
            </mat-card-content>
            <mat-card-actions align="end">
              <a mat-flat-button color="primary" [routerLink]="['/parent/child', child.id]">
                <mat-icon>assessment</mat-icon>
                View Results
              </a>
            </mat-card-actions>
          </mat-card>
        }
      </div>
    }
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
        background:
          radial-gradient(120% 130% at 12% 10%, #1d3a8f 0%, transparent 55%),
          linear-gradient(150deg, #0a1436 0%, #132456 55%, #0c1c46 100%);
        box-shadow: 0 20px 45px rgba(16, 33, 84, 0.28);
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
      .child-card {
        transition: box-shadow 0.22s ease, transform 0.22s ease, border-color 0.22s ease;
        border: 1px solid transparent;
      }
      .child-card:hover {
        box-shadow: 0 14px 30px rgba(20, 44, 110, 0.16);
        transform: translateY(-4px);
        border-color: rgba(47, 107, 255, 0.25);
      }
      .child-card .avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(140deg, #e7efff, #cdddff);
        color: #1240b8;
        border-radius: 50%;
      }
      .child-card .avatar mat-icon {
        font-size: 26px;
        width: 26px;
        height: 26px;
      }
      .child-meta {
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 0;
        color: var(--mat-sys-on-surface-variant);
        font-size: 0.9rem;
      }
      .child-meta mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    `,
  ],
})
export class ParentDashboardComponent implements OnInit {
  private readonly parent = inject(ParentService);

  readonly children = signal<Child[]>([]);
  readonly loading = signal(false);

  ngOnInit(): void {
    this.loading.set(true);
    this.parent.getChildren().subscribe({
      next: (children) => {
        this.children.set(children);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
