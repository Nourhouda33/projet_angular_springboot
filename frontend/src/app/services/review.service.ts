import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Review, ReviewRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private base: string = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient) {}

  // Poster un avis (CUSTOMER — achat vérifié côté backend)
  posterAvis(req: ReviewRequest): Observable<Review> {
    return this.http.post<Review>(this.base, req);
  }

  // Récupérer les avis actifs d'un produit (public)
  getAvisParProduit(productId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.base}/product/${productId}`);
  }

  // ADMIN — Tous les avis
  getAllAvis(): Observable<Review[]> {
    return this.http.get<Review[]>(this.base);
  }

  // ADMIN — Activer un avis
  activerAvis(id: number): Observable<Review> {
    return this.http.put<Review>(`${this.base}/${id}/activate`, {});
  }

  // ADMIN — Désactiver un avis (masquer du public)
  desactiverAvis(id: number): Observable<Review> {
    return this.http.put<Review>(`${this.base}/${id}/deactivate`, {});
  }

  // ADMIN — Supprimer un avis
  supprimerAvis(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
