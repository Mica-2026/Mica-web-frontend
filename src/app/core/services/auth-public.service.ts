import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, catchError, EMPTY } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PublicUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  avatar?: string;
  bio?: string;
  forumPostCount: number;
  isTwoFactorEnabled: boolean;
  createdAt: string;
}

const ACCESS_KEY  = 'mica_access';
const REFRESH_KEY = 'mica_refresh';

@Injectable({ providedIn: 'root' })
export class AuthPublicService {
  private http   = inject(HttpClient);
  private router = inject(Router);
  private api    = environment.apiUrl;

  currentUser = signal<PublicUser | null>(null);
  isLoading   = signal(false);
  isLoggedIn  = computed(() => !!this.currentUser());
  isMember    = computed(() => !!this.currentUser());

  // Tokens
  getAccess()  { return localStorage.getItem(ACCESS_KEY); }
  getRefresh() { return localStorage.getItem(REFRESH_KEY); }

  setTokens(access: string, refresh: string) {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  }

  clearTokens() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  }

  isTokenExpired(): boolean {
    const token = this.getAccess();
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Date.now() >= payload.exp * 1000;
    } catch { return true; }
  }

  // Init au démarrage
  init() {
    if (this.getAccess() && !this.isTokenExpired()) {
      this.loadMe();
    }
  }

  loadMe() {
    this.http.get<PublicUser>(`${this.api}/users/me`).pipe(
      tap(user => this.currentUser.set(user)),
      catchError(() => { this.clearTokens(); return EMPTY; })
    ).subscribe();
  }

  login(payload: { email: string; password: string; totpCode?: string }) {
    return this.http.post<{ accessToken: string; refreshToken: string }>(
      `${this.api}/auth/login`, payload
    ).pipe(
      tap(tokens => {
        this.setTokens(tokens.accessToken, tokens.refreshToken);
        this.loadMe();
      })
    );
  }

  register(payload: { firstName: string; lastName: string; email: string; password: string }) {
    return this.http.post<{ message: string }>(`${this.api}/auth/register`, payload);
  }

  logout() {
    this.http.post(`${this.api}/auth/logout`, {}).subscribe();
    this.clearTokens();
    this.currentUser.set(null);
    this.router.navigate(['/']);
  }

  refreshTokens() {
    const refreshToken = this.getRefresh();
    if (!refreshToken) return EMPTY;
    return this.http.post<{ accessToken: string; refreshToken: string }>(
      `${this.api}/auth/refresh`, { refreshToken }
    ).pipe(
      tap(tokens => this.setTokens(tokens.accessToken, tokens.refreshToken))
    );
  }

  verifyEmail(token: string) {
    return this.http.get<{ message: string }>(`${this.api}/auth/verify-email?token=${token}`);
  }

  forgotPassword(email: string) {
    return this.http.post(`${this.api}/auth/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string) {
    return this.http.post(`${this.api}/auth/reset-password`, { token, newPassword });
  }
}