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

  // Récupérer les avis approuvés d'un produit (public)
  getAvisParProduit(productId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.base}/product/${productId}`);
  }

  // Approuver un avis (ADMIN)
  approuver(id: number): Observable<Review> {
    return this.http.put<Review>(`${this.base}/${id}/approve`, {});
  }
}
