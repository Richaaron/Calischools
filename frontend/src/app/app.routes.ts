import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard('ADMIN')],
    loadComponent: () =>
      import('./layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'sessions',
        loadComponent: () =>
          import('./features/admin/sessions/sessions.component').then((m) => m.SessionsComponent),
      },
      {
        path: 'classes',
        loadComponent: () =>
          import('./features/admin/classes/classes.component').then((m) => m.ClassesComponent),
      },
      {
        path: 'subjects',
        loadComponent: () =>
          import('./features/admin/subjects/subjects.component').then((m) => m.SubjectsComponent),
      },
      {
        path: 'class-subjects',
        loadComponent: () =>
          import('./features/admin/class-subjects/class-subjects.component').then(
            (m) => m.ClassSubjectsComponent,
          ),
      },
      {
        path: 'grading-scales',
        loadComponent: () =>
          import('./features/admin/grading-scales/grading-scales.component').then(
            (m) => m.GradingScalesComponent,
          ),
      },
      {
        path: 'teachers',
        loadComponent: () =>
          import('./features/admin/teachers/teachers.component').then((m) => m.TeachersComponent),
      },
      {
        path: 'students',
        loadComponent: () =>
          import('./features/admin/students/students.component').then((m) => m.StudentsComponent),
      },
      {
        path: 'results',
        loadComponent: () =>
          import('./features/admin/results/results.component').then((m) => m.ResultsComponent),
      },
    ],
  },
  {
    path: 'teacher',
    canActivate: [authGuard, roleGuard('TEACHER')],
    loadComponent: () =>
      import('./layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/teacher/dashboard/teacher-dashboard.component').then(
            (m) => m.TeacherDashboardComponent,
          ),
      },
      {
        path: 'score-entry',
        loadComponent: () =>
          import('./features/teacher/score-entry/score-entry.component').then(
            (m) => m.ScoreEntryComponent,
          ),
      },
      {
        path: 'form-class',
        loadComponent: () =>
          import('./features/teacher/form-class/form-class.component').then(
            (m) => m.FormClassComponent,
          ),
      },
      {
        path: 'students',
        loadComponent: () =>
          import('./features/teacher/students/students.component').then(
            (m) => m.TeacherStudentsComponent,
          ),
      },
    ],
  },
  {
    path: 'parent',
    canActivate: [authGuard, roleGuard('PARENT')],
    loadComponent: () =>
      import('./layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/parent/dashboard/parent-dashboard.component').then(
            (m) => m.ParentDashboardComponent,
          ),
      },
      {
        path: 'child/:id',
        loadComponent: () =>
          import('./features/parent/child/parent-child.component').then(
            (m) => m.ParentChildComponent,
          ),
      },
    ],
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/profile/profile.component').then((m) => m.ProfileComponent),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
