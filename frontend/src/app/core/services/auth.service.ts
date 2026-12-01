import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  Rol,
  UsuarioDto,
} from '../models/ticketfast.models';

const TOKEN_KEY = 'ticketfast_token';
const USER_KEY = 'ticketfast_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = '/api/auth';

  private readonly _token = signal<string | null>(this.readToken());
  private readonly _currentUser = signal<UsuarioDto | null>(this.readUser());

  readonly token = this._token.asReadonly();
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this._token() && this._currentUser()));
  readonly isAdmin = computed(() => this._currentUser()?.rol === 'ROLE_ADMIN');

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/login`, request)
      .pipe(tap((res) => this.persistSession(res)));
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/register`, request)
      .pipe(tap((res) => this.persistSession(res)));
  }

  obtenerPerfil(): Observable<UsuarioDto> {
    return this.http.get<UsuarioDto>(`${this.baseUrl}/me`).pipe(
      tap((usuario) => {
        this._currentUser.set(usuario);
        localStorage.setItem(USER_KEY, JSON.stringify(usuario));
      })
    );
  }

  logout(redirect = true): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._token.set(null);
    this._currentUser.set(null);
    if (redirect) {
      void this.router.navigate(['/login']);
    }
  }

  getToken(): string | null {
    return this._token();
  }

  hasRole(role: Rol): boolean {
    return this._currentUser()?.rol === role;
  }

  private persistSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.usuario));
    this._token.set(res.token);
    this._currentUser.set(res.usuario);
  }

  private readToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private readUser(): UsuarioDto | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UsuarioDto;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  }
}
