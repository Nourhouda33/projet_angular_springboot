import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  topProducts: Product[] = [];
  isLoading = false;

  // Carousel index
  carouselStart = 0;
  readonly visibleCount = 4;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    public authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadTopProducts();
  }

  loadTopProducts(): void {
    this.isLoading = true;
    this.productService.getTopSelling().subscribe({
      next: (products) => {
        this.topProducts = products;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  get visibleProducts(): Product[] {
    return this.topProducts.slice(this.carouselStart, this.carouselStart + this.visibleCount);
  }

  prevSlide(): void {
    if (this.carouselStart > 0) {
      this.carouselStart = Math.max(0, this.carouselStart - this.visibleCount);
    }
  }

  nextSlide(): void {
    const max = this.topProducts.length - this.visibleCount;
    if (this.carouselStart < max) {
      this.carouselStart = Math.min(max, this.carouselStart + this.visibleCount);
    }
  }

  get canPrev(): boolean { return this.carouselStart > 0; }
  get canNext(): boolean { return this.carouselStart + this.visibleCount < this.topProducts.length; }

  viewProduct(id: number): void {
    this.router.navigate(['/products', id]);
  }

  addToCart(product: Product, event: Event): void {
    event.stopPropagation();
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/' } });
      return;
    }
    this.cartService.addItem({ produitId: product.id, quantite: 1 }).subscribe({
      next: () => {
        this.snackBar.open('Produit ajouté au panier !', 'Voir le panier', { duration: 3000 })
          .onAction().subscribe(() => this.router.navigate(['/cart']));
      },
      error: () => {
        this.snackBar.open('Erreur lors de l\'ajout au panier', 'Fermer', { duration: 2500 });
      }
    });
  }

  hasPromo(product: Product): boolean {
    return !!product.prixPromo && product.prixPromo < product.prix;
  }

  getEffectivePrice(product: Product): number {
    return this.hasPromo(product) ? product.prixPromo! : product.prix;
  }

  getDiscountPercent(product: Product): number {
    if (!product.prixPromo || product.prixPromo >= product.prix) return 0;
    return Math.round((1 - product.prixPromo / product.prix) * 100);
  }

  getCategoryEmoji(name: string): string {
    const map: Record<string, string> = {
      'légumes': '🥦', 'legumes': '🥦', 'fruits': '🍎',
      'laitier': '🥛', 'laitiers': '🥛', 'viande': '🥩',
      'miel': '🍯', 'huile': '🫒', 'céréales': '🌾',
      'épices': '🌶️', 'oeufs': '🥚', 'poisson': '🐟',
      'herbes': '🌿', 'bio': '🌱',
    };
    const key = (name || '').toLowerCase().trim();
    for (const k of Object.keys(map)) {
      if (key.includes(k)) return map[k];
    }
    return '🌾';
  }
}
