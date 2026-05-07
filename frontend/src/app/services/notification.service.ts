import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, interval, Subscription, of } from 'rxjs';
import { tap, catchError, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Notification, NotificationCount } from '../models';

@Injectable({ providedIn: 'root' })
export class NotificationService implements OnDestroy {

  private readonly api = `${environment.apiUrl}/notifications`;

  // Observable du nombre de non-lues
  private count$ = new BehaviorSubject<number>(0);
  // Observable de la liste
  private notifications$ = new BehaviorSubject<Notification[]>([]);

  private pollSub?: Subscription;
  private readonly POLL_INTERVAL = 30_000; // 30 secondes

  constructor(private http: HttpClient) {}

  // ── Getters observables ──

  getCount$(): Observable<number> {
    return this.count$.asObservable();
  }

  getNotifications$(): Observable<Notification[]> {
    return this.notifications$.asObservable();
  }

  // ── Démarrer le polling (appeler depuis layout quand connecté) ──

  startPolling(): void {
    this.loadAll();
    this.pollSub = interval(this.POLL_INTERVAL).pipe(
      switchMap(() => this.fetchAll())
    ).subscribe(list => this.notifications$.next(list));
  }

  stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.count$.next(0);
    this.notifications$.next([]);
  }

  // ── Appels HTTP ──

  loadAll(): void {
    this.fetchAll().subscribe(list => this.notifications$.next(list));
    this.fetchCount().subscribe(c => this.count$.next(c.nonLues));
  }

  private fetchAll(): Observable<Notification[]> {
    return this.http.get<Notification[]>(this.api).pipe(
      tap(list => {
        const nonLues = list.filter(n => !n.lue).length;
        this.count$.next(nonLues);
      }),
      catchError(() => of([]))
    );
  }

  private fetchCount(): Observable<NotificationCount> {
    return this.http.get<NotificationCount>(`${this.api}/count`).pipe(
      catchError(() => of({ total: 0, nonLues: 0 }))
    );
  }

  marquerLue(id: number): Observable<void> {
    return this.http.put<void>(`${this.api}/${id}/lire`, {}).pipe(
      tap(() => {
        const updated = this.notifications$.value.map(n =>
          n.id === id ? { ...n, lue: true } : n
        );
        this.notifications$.next(updated);
        const nonLues = updated.filter(n => !n.lue).length;
        this.count$.next(nonLues);
      }),
      catchError(() => of(undefined as void))
    );
  }

  marquerToutesLues(): Observable<void> {
    return this.http.put<void>(`${this.api}/lire-tout`, {}).pipe(
      tap(() => {
        const updated = this.notifications$.value.map(n => ({ ...n, lue: true }));
        this.notifications$.next(updated);
        this.count$.next(0);
      }),
      catchError(() => of(undefined as void))
    );
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`).pipe(
      tap(() => {
        const updated = this.notifications$.value.filter(n => n.id !== id);
        this.notifications$.next(updated);
        const nonLues = updated.filter(n => !n.lue).length;
        this.count$.next(nonLues);
      }),
      catchError(() => of(undefined as void))
    );
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }
}
