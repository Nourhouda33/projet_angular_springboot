import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, shareReplay } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Category, CategoryRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private base: string = `${environment.apiUrl}/categories`;

  // Cache mémoire : évite de rappeler l'API si les catégories sont déjà chargées
  private cache$: Observable<Category[]> | null = null;

  constructor(private http: HttpClient) {}

  // Récupération de toutes les catégories — mise en cache automatique
  getAll(): Observable<Category[]> {
    if (!this.cache$) {
      this.cache$ = this.http.get<Category[]>(this.base).pipe(
        shareReplay(1)  // partage le résultat entre tous les abonnés (layout + products)
      );
    }
    return this.cache$;
  }

  // Invalider le cache après création/modification/suppression
  invalidateCache(): void {
    this.cache$ = null;
  }

  getById(id: number): Observable<Category> {
    return this.http.get<Category>(`${this.base}/${id}`);
  }

  create(req: CategoryRequest): Observable<Category> {
    return this.http.post<Category>(this.base, req).pipe(
      tap(() => this.invalidateCache())
    );
  }

  update(id: number, req: CategoryRequest): Observable<Category> {
    return this.http.put<Category>(`${this.base}/${id}`, req).pipe(
      tap(() => this.invalidateCache())
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`).pipe(
      tap(() => this.invalidateCache())
    );
  }
}
