import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from '../core/services/auth.service';
import { LoadingService } from '../core/services/loading.service';
import { openConfirm } from '../shared/confirm-dialog/confirm-dialog.component';
import { LogoComponent } from '../shared/logo/logo.component';
import { Role } from '../core/models';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

const NAV_ITEMS: Record<Role, NavItem[]> = {
  ADMIN: [
    { label: 'Dashboard', route: '/admin/dashboard', icon: 'dashboard' },
    { label: 'Academic Sessions', route: '/admin/sessions', icon: 'event' },
    { label: 'Classes', route: '/admin/classes', icon: 'class' },
    { label: 'Subjects', route: '/admin/subjects', icon: 'menu_book' },
    { label: 'Class Subjects', route: '/admin/class-subjects', icon: 'assignment' },
    { label: 'Grading Scales', route: '/admin/grading-scales', icon: 'grading' },
    { label: 'Teachers', route: '/admin/teachers', icon: 'person' },
    { label: 'Students', route: '/admin/students', icon: 'groups' },
    { label: 'Results', route: '/admin/results', icon: 'assessment' },
    { label: 'My Profile', route: '/profile', icon: 'account_circle' },
  ],
  TEACHER: [
    { label: 'Dashboard', route: '/teacher/dashboard', icon: 'dashboard' },
    { label: 'Score Entry', route: '/teacher/score-entry', icon: 'edit_note' },
    { label: 'Form Class', route: '/teacher/form-class', icon: 'checklist' },
    { label: 'Students', route: '/teacher/students', icon: 'groups' },
    { label: 'My Profile', route: '/profile', icon: 'account_circle' },
  ],
  PARENT: [
    { label: 'My Children', route: '/parent/dashboard', icon: 'family_restroom' },
    { label: 'My Profile', route: '/profile', icon: 'account_circle' },
  ],
};

@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    MatProgressBarModule,
    LogoComponent,
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
})
export class MainLayoutComponent {
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly loadingService = inject(LoadingService);

  readonly displayName = computed(() => this.auth.currentUser()?.displayName ?? '');
  readonly role = this.auth.role;
  readonly loading = this.loadingService.loading;
  readonly navItems = computed<NavItem[]>(() => {
    const role = this.auth.role();
    return role ? NAV_ITEMS[role] : [];
  });

  readonly isHandset = signal(false);

  constructor() {
    inject(BreakpointObserver)
      .observe(Breakpoints.Handset)
      .pipe(takeUntilDestroyed())
      .subscribe((result) => this.isHandset.set(result.matches));
  }

  logout(): void {
    openConfirm(this.dialog, {
      title: 'Log out',
      message: 'Are you sure you want to log out?',
      confirmText: 'Log out',
    })
      .afterClosed()
      .subscribe((confirmed?: boolean) => {
        if (confirmed) {
          this.auth.logout();
        }
      });
  }
}
