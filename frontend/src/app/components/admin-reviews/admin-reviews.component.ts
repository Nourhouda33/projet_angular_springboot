import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReviewService } from '../../services/review.service';
import { Review } from '../../models';

@Component({
  selector: 'app-admin-reviews',
  templateUrl: './admin-reviews.component.html',
  styleUrls: ['./admin-reviews.component.scss']
})
export class AdminReviewsComponent implements OnInit {

  reviews: Review[] = [];
  filteredReviews: Review[] = [];
  isLoading = true;

  // Filtres
  filterStatus: 'all' | 'active' | 'inactive' = 'all';
  searchText = '';

  constructor(
    private reviewService: ReviewService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadReviews();
  }

  loadReviews(): void {
    this.isLoading = true;
    this.reviewService.getAllAvis().subscribe({
      next: (reviews) => {
        this.reviews = reviews;
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.snackBar.open('Erreur lors du chargement des avis', 'Fermer', { duration: 2500 });
      }
    });
  }

  applyFilters(): void {
    let result = [...this.reviews];

    if (this.filterStatus === 'active') {
      result = result.filter(r => r.approuve);
    } else if (this.filterStatus === 'inactive') {
      result = result.filter(r => !r.approuve);
    }

    if (this.searchText.trim()) {
      const q = this.searchText.toLowerCase();
      result = result.filter(r =>
        (r.nomClient ?? r.nomAuteur ?? '').toLowerCase().includes(q) ||
        (r.nomProduit ?? '').toLowerCase().includes(q) ||
        (r.commentaire ?? '').toLowerCase().includes(q)
      );
    }

    this.filteredReviews = result;
  }

  toggleStatus(review: Review): void {
    const action$ = review.approuve
      ? this.reviewService.desactiverAvis(review.id)
      : this.reviewService.activerAvis(review.id);

    action$.subscribe({
      next: (updated) => {
        const idx = this.reviews.findIndex(r => r.id === review.id);
        if (idx !== -1) {
          this.reviews[idx] = { ...this.reviews[idx], approuve: updated.approuve };
        }
        this.applyFilters();
        const msg = updated.approuve ? 'Avis activé — visible publiquement' : 'Avis désactivé — masqué du public';
        this.snackBar.open(msg, 'Fermer', { duration: 2500 });
      },
      error: () => {
        this.snackBar.open('Erreur lors de la mise à jour', 'Fermer', { duration: 2500 });
      }
    });
  }

  supprimer(review: Review): void {
    if (!confirm(`Supprimer définitivement l'avis de ${review.nomClient ?? review.nomAuteur} ?`)) return;

    this.reviewService.supprimerAvis(review.id).subscribe({
      next: () => {
        this.reviews = this.reviews.filter(r => r.id !== review.id);
        this.applyFilters();
        this.snackBar.open('Avis supprimé', 'Fermer', { duration: 2000 });
      },
      error: () => {
        this.snackBar.open('Erreur lors de la suppression', 'Fermer', { duration: 2500 });
      }
    });
  }

  getStars(note: number): number[] {
    return Array.from({ length: 5 }, (_, i) => i + 1);
  }

  get totalActifs(): number   { return this.reviews.filter(r => r.approuve).length; }
  get totalInactifs(): number { return this.reviews.filter(r => !r.approuve).length; }
}
