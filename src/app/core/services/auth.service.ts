import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { tap, catchError, switchMap, retry } from 'rxjs/operators';
import { LoginRequest, LoginResponse, CurrentUser, Role } from '../models/models';

const API_URL = 'http://localhost:8081/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  private currentUserSubject = new BehaviorSubject<CurrentUser | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private accessToken = signal<string | null>(this.getStoredToken());

  constructor() {
    // Load user data if token exists
    if (this.hasToken()) {
      this.loadCurrentUser().subscribe();
    }
  }

  /**
   * Login with email and password
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${API_URL}/auth/login`, credentials)
      .pipe(
        tap((response) => {
          this.setToken(response.accessToken);
          this.isAuthenticatedSubject.next(true);
        }),
        catchError((error) => {
          console.error('Login failed:', error);
          return throwError(() => new Error(error.error?.message || 'Login failed'));
        })
      );
  }

  /**
   * Load current user information
   */
  loadCurrentUser(): Observable<CurrentUser> {
    if (!this.hasToken()) {
      return throwError(() => new Error('No token available'));
    }

    return this.http
      .get<CurrentUser>(`${API_URL}/users/me`)
      .pipe(
        tap((user) => {
          this.currentUserSubject.next(user);
        }),
        catchError((error) => {
          console.error('Failed to load current user:', error);
          if (error.status === 401) {
            this.logout();
          }
          return throwError(() => error);
        })
      );
  }

  /**
   * Refresh access token
   */
  refreshToken(): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${API_URL}/auth/refresh`, {})
      .pipe(
        tap((response) => {
          this.setToken(response.accessToken);
        }),
        catchError((error) => {
          console.error('Token refresh failed:', error);
          this.logout();
          return throwError(() => error);
        })
      );
  }

  /**
   * Change password
   */
  changePassword(
    currentPassword: string,
    newPassword: string
  ): Observable<{ message: string }> {
    return this.http
      .patch<{ message: string }>(`${API_URL}/auth/change-password`, {
        currentPassword,
        newPassword
      })
      .pipe(
        tap(() => {
          console.log('Password changed successfully');
        }),
        catchError((error) => {
          console.error('Failed to change password:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Logout
   */
  logout(): Observable<any> {
    // Call logout endpoint if needed
    return this.http
      .post(`${API_URL}/auth/logout`, {})
      .pipe(
        tap(() => {
          this.clearAuth();
        }),
        catchError(() => {
          // Even if logout endpoint fails, clear local auth
          this.clearAuth();
          return of(null);
        })
      );
  }

  /**
   * Get access token
   */
  getAccessToken(): string | null {
    return this.accessToken();
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.hasToken();
  }

  /**
   * Get current user role
   */
  getUserRole(): Role | null {
    const user = this.currentUserSubject.value;
    return user?.role || null;
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: Role): boolean {
    const userRole = this.getUserRole();
    return userRole === role;
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles: Role[]): boolean {
    const userRole = this.getUserRole();
    return userRole ? roles.includes(userRole) : false;
  }

  // ========== Private Helper Methods ==========

  private setToken(token: string): void {
    localStorage.setItem('accessToken', token);
    this.accessToken.set(token);
  }

  private getStoredToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('accessToken');
    }
    return null;
  }

  private hasToken(): boolean {
    return this.getStoredToken() !== null;
  }

  private clearAuth(): void {
    localStorage.removeItem('accessToken');
    this.accessToken.set(null);
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }
}
