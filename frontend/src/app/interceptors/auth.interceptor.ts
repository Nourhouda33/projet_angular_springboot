import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthResponse } from '../models';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  // Évite les appels refresh simultanés
  private isRefreshing = false;
  private refreshDone$ = new BehaviorSubject<AuthResponse | null>(null);

  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Ne pas injecter le token sur les endpoints d'auth publics
    const isAuthEndpoint = request.url.includes('/auth/login')
      || request.url.includes('/auth/register')
      || request.url.includes('/auth/refresh')
      || request.url.includes('/auth/forgot-password')
      || request.url.includes('/auth/reset-password');

    // Ajouter le header ngrok sur toutes les requêtes (évite la page d'avertissement)
    const isNgrok = request.url.includes('ngrok');
    if (isNgrok) {
      request = request.clone({
        setHeaders: { 'ngrok-skip-browser-warning': 'true' }
      });
    }

    const token = this.authService.getToken();
    if (token && !isAuthEndpoint) {
      request = this.addToken(request, token);
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 && !isAuthEndpoint) {
          return this.handle401(request, next);
        }

        if (error.status === 403) {
          // Ne pas afficher "Accès refusé" pour les endpoints de notifications
          // (appelés au démarrage même sans être connecté)
          const isNotifEndpoint = request.url.includes('/notifications');
          const isLoggedIn = !!this.authService.getToken();

          if (!isNotifEndpoint && isLoggedIn) {
            this.snackBar.open('Accès refusé.', 'Fermer', {
              duration: 3000,
              panelClass: ['error-snack']
            });
          }
        } else if (error.status === 0) {
          this.snackBar.open('Impossible de contacter le serveur.', 'Fermer', {
            duration: 4000,
            panelClass: ['error-snack']
          });
        }
        return throwError(() => error);
      })
    );
  }

  // Ajoute le Bearer token + header ngrok (évite la page d'avertissement ngrok)
  private addToken(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
    return request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        'ngrok-skip-browser-warning': 'true'
      }
    });
  }

  // Gestion du 401 : tente un refresh, puis rejoue la requête
  private handle401(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const refreshToken = this.authService.getRefreshToken();

    if (!refreshToken) {
      this.sessionExpired();
      return throwError(() => new Error('No refresh token'));
    }

    if (this.isRefreshing) {
      // Attendre que le refresh en cours se termine
      return this.refreshDone$.pipe(
        filter(res => res !== null),
        take(1),
        switchMap(res => next.handle(this.addToken(request, res!.accessToken)))
      );
    }

    this.isRefreshing = true;
    this.refreshDone$.next(null);

    return this.authService.refreshToken().pipe(
      switchMap((res: AuthResponse) => {
        this.isRefreshing = false;
        this.refreshDone$.next(res);
        return next.handle(this.addToken(request, res.accessToken));
      }),
      catchError(err => {
        this.isRefreshing = false;
        this.sessionExpired();
        return throwError(() => err);
      })
    );
  }

  // Session expirée : nettoyer et rediriger
  private sessionExpired(): void {
    this.authService.clearSession();
    this.snackBar.open('Session expirée. Veuillez vous reconnecter.', 'Fermer', {
      duration: 4000,
      panelClass: ['error-snack']
    });
  }
}
