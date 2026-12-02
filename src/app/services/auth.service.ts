import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
export type UserRole = 'ADMIN' | 'USER';
export interface AuthUser {
id: string;  
name: string;  
email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser extends AuthUser {
  loginCount: number;
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  lastLoginLocation: string | null;
  lastLoginDevice: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginEvent {
  id: string;
  occurredAt: string;
  ip: string;
  location: string;
  device: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl.replace(/\/$/, '');
  readonly currentUser = signal<AuthUser | null>(null);
  readonly isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');

  getSetupStatus(): Observable<{ setupRequired: boolean }> {
    return this.http.get<{ setupRequired: boolean }>(`${this.apiUrl}/auth/setup-status`);
  }

  getCurrentUser(): Observable<{ user: AuthUser }> {
    return this.http.get<{ user: AuthUser }>(`${this.apiUrl}/auth/me`).pipe(
      tap(({ user }) => this.currentUser.set(user))
    );
  }

  register(payload: { name: string; email: string; password: string }): Observable<{ user: AuthUser }> {
    return this.http.post<{ user: AuthUser }>(`${this.apiUrl}/auth/register`, payload).pipe(
      tap(({ user }) => this.currentUser.set(user))
    );
  }

  setupOwner(payload: { name: string; email: string; password: string }): Observable<{ user: AuthUser }> {
    return this.http.post<{ user: AuthUser }>(`${this.apiUrl}/auth/setup`, payload).pipe(
      tap(({ user }) => this.currentUser.set(user))
    );
  }

  login(email: string, password: string): Observable<{ user: AuthUser }> {
    return this.http.post<{ user: AuthUser }>(`${this.apiUrl}/auth/login`, { email, password }).pipe(
      tap(({ user }) => this.currentUser.set(user))
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/auth/logout`, {}).pipe(
      tap(() => this.currentUser.set(null))
    );
  }

  updateProfile(name: string, email: string): Observable<{ user: AuthUser }> {
    return this.http.patch<{ user: AuthUser }>(`${this.apiUrl}/auth/profile`, { name, email }).pipe(
      tap(({ user }) => this.currentUser.set(user))
    );
  }

  changePassword(currentPassword: string, newPassword: string): Observable<{ changed: boolean }> {
    return this.http.post<{ changed: boolean }>(`${this.apiUrl}/auth/change-password`, {
      currentPassword,
      newPassword
    });
  }

  revokeOtherSessions(): Observable<{ revokedCount: number }> {
    return this.http.post<{ revokedCount: number }>(
      `${this.apiUrl}/auth/sessions/revoke-others`,
      {}
    );
  }

  // --- Administración de usuarios (solo ADMIN) ---

  getUsers(filter = ''): Observable<{ data: AdminUser[]; total: number }> {
    const params: Record<string, string> = {};
    if (filter.trim()) {
      params['filter'] = filter.trim();
    }
    return this.http.get<{ data: AdminUser[]; total: number }>(`${this.apiUrl}/admin/users`, { params });
  }

  getUserAccessHistory(id: string): Observable<{ data: LoginEvent[] }> {
    return this.http.get<{ data: LoginEvent[] }>(
      `${this.apiUrl}/admin/users/${encodeURIComponent(id)}/access-history`
    );
  }

  updateUser(id: string, payload: { role?: UserRole; active?: boolean }): Observable<{ user: AdminUser }> {
    return this.http.patch<{ user: AdminUser }>(`${this.apiUrl}/admin/users/${id}`, payload);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/users/${id}`);
  }
}
