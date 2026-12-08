import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  MeResponse,
  Profile,
  ProfileUpdate,
  Role,
  SessionUser,
} from '../models';

const TOKEN_KEY = 'cali.token';
const USER_KEY = 'cali.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly base = `${environment.apiBaseUrl}/auth`;

  private readonly _currentUser = signal<SessionUser | null>(this.readStoredUser());
  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this._currentUser() !== null);
  readonly role = computed<Role | null>(() => this._currentUser()?.role ?? null);

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(request: LoginRequest) {
    return this.http
      .post<LoginResponse>(`${this.base}/login`, request)
      .pipe(tap((response) => this.persistSession(response)));
  }

  changePassword(request: ChangePasswordRequest) {
    return this.http.post<void>(`${this.base}/change-password`, request);
  }

  me() {
    return this.http
      .get<MeResponse>(`${this.base}/me`)
      .pipe(tap((response) => this.setUser(response)));
  }

  getProfile() {
    return this.http.get<Profile>(`${environment.apiBaseUrl}/profile`);
  }

  updateProfile(request: ProfileUpdate) {
    return this.http
      .put<Profile>(`${environment.apiBaseUrl}/profile`, request)
      .pipe(tap((profile) => this.applyProfile(profile)));
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._currentUser.set(null);
  }

  markPasswordChanged(): void {
    const current = this._currentUser();
    if (current) {
      this.setUser({ ...current, mustChangePassword: false });
    }
  }

  private persistSession(response: LoginResponse): void {
    localStorage.setItem(TOKEN_KEY, response.token);
    this.setUser({
      username: response.username,
      role: response.role,
      displayName: response.displayName,
      mustChangePassword: response.mustChangePassword,
      profileId: response.profileId,
    });
  }

  private setUser(user: SessionUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this._currentUser.set(user);
  }

  private applyProfile(profile: Profile): void {
    const current = this._currentUser();
    if (!current) {
      return;
    }
    this.setUser({ ...current, displayName: profile.displayName });
  }

  private readStoredUser(): SessionUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as SessionUser;
    } catch {
      return null;
    }
  }
}
