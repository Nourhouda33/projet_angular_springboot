import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Clés de stockage local
  private readonly TOKEN_KEY: string = 'fd_token';
  private readonly REFRESH_KEY: string = 'fd_refresh_token';
  private readonly USER_KEY: string = 'fd_user';

  // Observable pour l'état de connexion verifier esque le token existe ou non a partire de local storge
  private loggedIn$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(this.hasToken());

  // Injection de dépendances
  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  // ---- Appels HTTP ----

  // Connexion de l'utilisateur
  login(req: LoginRequest): Observable<AuthResponse> {
    const payload = {
      email: req.email,
      motDePasse: req.motDePasse,
      password: req.motDePasse   
    };
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, payload).pipe(
      tap(res => this.saveSession(res))
    );
  }

  // Inscription d'un nouvel utilisateur
  register(req: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, req).pipe(
      tap(res => this.saveSession(res))
    );
  }

  // Renouvellement du token via refreshToken
  refreshToken(): Observable<AuthResponse> {
    const refreshToken = this.getRefreshToken();
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/refresh`, { refreshToken }).pipe(
      tap(res => this.saveSession(res))
    );
  }

  // Déconnexion côté serveur (invalide le refreshToken)
  logoutApi(): Observable<void> {
    const refreshToken = this.getRefreshToken();
    return this.http.post<void>(`${environment.apiUrl}/auth/logout`, { refreshToken });
  }

  // Demande de réinitialisation de mot de passe
  forgotPassword(email: string): Observable<{ message: string; resetToken: string }> {
    return this.http.post<{ message: string; resetToken: string }>(
      `${environment.apiUrl}/auth/forgot-password`,
      { email }
    );
  }

  // Réinitialisation du mot de passe avec le token
  resetPassword(token: string, nouveauMotDePasse: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${environment.apiUrl}/auth/reset-password`,
      { token, nouveauMotDePasse }
    );
  }

  // ---- Gestion de session ----

  // Sauvegarde de la session utilisateur
  saveSession(res: AuthResponse): void {
    localStorage.setItem(this.TOKEN_KEY, res.accessToken);
    if (res.refreshToken) {
      localStorage.setItem(this.REFRESH_KEY, res.refreshToken);
    }
    localStorage.setItem(this.USER_KEY, JSON.stringify(res));
    this.loggedIn$.next(true);
  }

  // Déconnexion de l'utilisateur (locale + API)
  logout(): void {
    // Appel API best-effort (on ne bloque pas si ça échoue)
    const refreshToken = this.getRefreshToken();
    if (refreshToken) {
      this.http.post<void>(`${environment.apiUrl}/auth/logout`, { refreshToken })
        .subscribe({ error: () => {} });
    }
    this.clearSession();
  }

  // Nettoyage local uniquement (utilisé par l'intercepteur)
  clearSession(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.loggedIn$.next(false);
    this.router.navigate(['/products']);
  }

  // Récupération du token d'accès
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // Récupération du refresh token
  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_KEY);
  }

  // Vérification de la présence du token
  private hasToken(): boolean {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }

  // Récupération des informations utilisateur
  getUser(): AuthResponse | null {
    const raw: string | null = localStorage.getItem(this.USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  // ---- Guards et vérifications de rôle ----

  // Vérification de la connexion
  isLoggedIn(): boolean {
    return this.hasToken();
  }

  // Observable de l'état de connexion
  isLoggedIn$(): Observable<boolean> {
    return this.loggedIn$.asObservable();
  }

  // Récupération du rôle utilisateur
  getRole(): string {
    return this.getUser()?.role ?? '';
  }

  // Vérification du rôle administrateur
  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  // Vérification du rôle vendeur
  isSeller(): boolean {
    return this.getRole() === 'SELLER';
  }

  // Vérification du rôle client
  isCustomer(): boolean {
    return this.getRole() === 'CUSTOMER';
  }
}
