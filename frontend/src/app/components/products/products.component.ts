// Angular core imports
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

// RxJS imports
import { Subject, debounceTime, distinctUntilChanged, takeUntil, interval } from 'rxjs';

// Material imports
import { MatSnackBar } from '@angular/material/snack-bar';

// Services
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

// Models
import { Product, Category } from '../../models';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit, OnDestroy {
  // Public properties - Products and categories
  products: Product[] = [];
  categories: Category[] = [];
  isLoading: boolean = false;

  // Produit de la semaine
  weeklyProduct: Product | null = null;

  // Top produits (carousel)
  topProducts: Product[] = [];
  isTopLoading = false;
  carouselStart = 0;
  readonly topVisibleCount = 4;

  // Compte à rebours (fin de semaine)
  countdown = { days: 0, hours: 0, minutes: 0, seconds: 0 };

  // Form controls for filters
  searchControl: FormControl = new FormControl('');
  categoryControl: FormControl = new FormControl('');
  prixMinControl: FormControl = new FormControl('');
  prixMaxControl: FormControl = new FormControl('');
  promoControl: FormControl = new FormControl(false);
  sortByControl: FormControl = new FormControl('dateCreation');
  sortDirControl: FormControl = new FormControl('desc');

  // Pagination properties
  page: number = 0;
  pageSize: number = 12;
  totalElements: number = 0;
  totalPages: number = 0;

  // Private properties
  private destroy$: Subject<void> = new Subject<void>();

  // Constructor with dependency injection
  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService,
    public authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  // Lifecycle hooks
  ngOnInit(): void {
    // ── Récupérer ?search= et ?categoryId= depuis l'URL (navbar search) ──
    // Utilise queryParamMap pour réagir même si on est déjà sur /products
    this.route.queryParamMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const search = params.get('search') ?? '';
      const categoryId = params.get('categoryId') ?? '';

      // Mettre à jour les contrôles sans déclencher les valueChanges
      if (this.searchControl.value !== search) {
        this.searchControl.setValue(search, { emitEvent: false });
      }
      if (categoryId && this.categoryControl.value !== +categoryId) {
        this.categoryControl.setValue(+categoryId, { emitEvent: false });
      }

      // Recharger les produits à chaque changement d'URL
      this.page = 0;
      this.loadProducts();
    });

    this.initializeFilters();
    this.loadCategories();
    this.loadWeeklyProduct();
    this.loadTopProducts();
    this.startCountdown();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Public methods
  loadProducts(): void {
    this.isLoading = true;
    this.productService.getProducts({
      page: this.page,
      size: this.pageSize,
      search: this.searchControl.value || undefined,
      categoryId: this.categoryControl.value || undefined,
      prixMin: this.prixMinControl.value !== '' && this.prixMinControl.value !== null
        ? +this.prixMinControl.value : undefined,
      prixMax: this.prixMaxControl.value !== '' && this.prixMaxControl.value !== null
        ? +this.prixMaxControl.value : undefined,
      promo: this.promoControl.value || undefined,
      sortBy: this.sortByControl.value || 'dateCreation',
      sortDir: this.sortDirControl.value || 'desc'
    }).subscribe({
      next: (page) => {
        this.products = page.content;
        this.totalElements = page.totalElements;
        this.totalPages = page.totalPages;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.snackBar.open('Erreur lors du chargement des produits', 'Fermer', { duration: 2500 });
      }
    });
  }

  viewProduct(id: number): void {
    this.router.navigate(['/products', id]);
  }

  addToCart(product: Product, event: Event): void {
    event.stopPropagation();

    // Si non connecté → redirection immédiate vers /login
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/products' }
      });
      return;
    }

    this.cartService.addItem({ 
      produitId: product.id, 
      quantite: 1 
    }).subscribe({
      next: () => {
        this.snackBar.open('Produit ajouté au panier !', 'Voir le panier', { duration: 3000 })
          .onAction().subscribe(() => this.router.navigate(['/cart']));
      },
      error: () => {
        this.snackBar.open('Erreur lors de l\'ajout au panier', 'Fermer', { duration: 2500 });
      }
    });
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.categoryControl.setValue('');
    this.prixMinControl.setValue('');
    this.prixMaxControl.setValue('');
    this.promoControl.setValue(false);
    this.sortByControl.setValue('dateCreation');
    this.sortDirControl.setValue('desc');
  }

  hasPromo(product: Product): boolean {
    return !!product.prixPromo && product.prixPromo < product.prix;
  }

  getEffectivePrice(product: Product): number {
    return this.hasPromo(product) ? product.prixPromo! : product.prix;
  }

  onPageChange(event: any): void {
    this.page = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadProducts();
    window.scrollTo(0, 0);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  goToPage(p: number): void {
    if (p < 0 || p >= this.totalPages) return;
    this.page = p;
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** Returns visible page numbers with ellipsis (-1) */
  getVisiblePages(): number[] {
    const total = this.totalPages;
    const current = this.page;
    if (total <= 7) return Array.from({ length: total }, (_, i) => i);

    const pages: number[] = [0];
    if (current > 2) pages.push(-1);
    for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) {
      pages.push(i);
    }
    if (current < total - 3) pages.push(-1);
    pages.push(total - 1);
    return pages;
  }

  getCategoryEmoji(name: string): string {
    const map: Record<string, string> = {
      'légumes': '🥦', 'legumes': '🥦',
      'fruits': '🍎',
      'laitier': '🥛', 'laitiers': '🥛', 'produits laitiers': '🥛',
      'viande': '🥩', 'viandes': '🥩',
      'miel': '🍯',
      'huile': '🫒', 'huiles': '🫒',
      'céréales': '🌾', 'cereales': '🌾',
      'épices': '🌶️', 'epices': '🌶️',
      'oeufs': '🥚', 'œufs': '🥚',
      'poisson': '🐟', 'poissons': '🐟',
      'herbes': '🌿',
      'bio': '🌱',
    };
    const key = (name || '').toLowerCase().trim();
    for (const k of Object.keys(map)) {
      if (key.includes(k)) return map[k];
    }
    return '🌾';
  }

  getDiscountPercent(product: Product): number {
    if (!product.prixPromo || product.prixPromo >= product.prix) return 0;
    return Math.round((1 - product.prixPromo / product.prix) * 100);
  }

  isNew(product: Product): boolean {
    if (!product.dateCreation) return false;
    const created = new Date(product.dateCreation);
    const now = new Date();
    const diffDays = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= 14;
  }

  getStars(note: number): string {
    const full = Math.round(note);
    return '★'.repeat(full) + '☆'.repeat(5 - full);
  }

  // Private methods

  /** Charge le top produits pour le carousel */
  loadTopProducts(): void {
    this.isTopLoading = true;
    this.productService.getTopSelling().subscribe({
      next: (products) => {
        this.topProducts = products;
        this.isTopLoading = false;
      },
      error: () => { this.isTopLoading = false; }
    });
  }

  get visibleTopProducts(): Product[] {
    return this.topProducts.slice(this.carouselStart, this.carouselStart + this.topVisibleCount);
  }

  prevSlide(): void {
    if (this.carouselStart > 0) {
      this.carouselStart = Math.max(0, this.carouselStart - this.topVisibleCount);
    }
  }

  nextSlide(): void {
    const max = this.topProducts.length - this.topVisibleCount;
    if (this.carouselStart < max) {
      this.carouselStart = Math.min(max, this.carouselStart + this.topVisibleCount);
    }
  }

  get canPrev(): boolean { return this.carouselStart > 0; }
  get canNext(): boolean { return this.carouselStart + this.topVisibleCount < this.topProducts.length; }

  /** Charge le produit de la semaine = le #1 des meilleures ventes */
  private loadWeeklyProduct(): void {
    this.productService.getTopSelling().subscribe({
      next: (products) => {
        // Le #1 top selling devient le produit de la semaine
        // Si pas de ventes encore → fallback sur le premier produit en promo
        if (products && products.length > 0) {
          this.weeklyProduct = products[0];
        } else {
          // Fallback : premier produit en promo
          this.productService.getProducts({ page: 0, size: 20, promo: true }).subscribe({
            next: (page) => {
              this.weeklyProduct = page.content[0] ?? null;
            },
            error: () => { this.weeklyProduct = null; }
          });
        }
      },
      error: () => {
        // Fallback si l'endpoint échoue
        this.productService.getProducts({ page: 0, size: 20 }).subscribe({
          next: (page) => {
            const promo = page.content.find(p => p.prixPromo && p.prixPromo < p.prix);
            this.weeklyProduct = promo ?? page.content[0] ?? null;
          },
          error: () => { this.weeklyProduct = null; }
        });
      }
    });
  }

  /** Démarre le compte à rebours jusqu'à la fin de la semaine (dimanche minuit) */
  private startCountdown(): void {
    const getEndOfWeek = (): Date => {
      const now = new Date();
      const end = new Date(now);
      // Prochain dimanche à 23:59:59
      const daysUntilSunday = (7 - now.getDay()) % 7 || 7;
      end.setDate(now.getDate() + daysUntilSunday);
      end.setHours(23, 59, 59, 0);
      return end;
    };

    const updateCountdown = () => {
      const now = new Date().getTime();
      const end = getEndOfWeek().getTime();
      const diff = Math.max(0, end - now);

      this.countdown = {
        days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours:   Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000)
      };
    };

    updateCountdown();
    interval(1000).pipe(takeUntil(this.destroy$)).subscribe(() => updateCountdown());
  }

  private initializeFilters(): void {
    // Recherche texte — debounce 400ms (saisie manuelle dans la page)
    this.searchControl.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.page = 0;
      this.loadProducts();
    });

    // Filtre catégorie — immédiat
    this.categoryControl.valueChanges.pipe(
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.page = 0;
      this.loadProducts();
    });

    // Filtre prix min — debounce 600ms
    this.prixMinControl.valueChanges.pipe(
      debounceTime(600),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.page = 0;
      this.loadProducts();
    });

    // Filtre prix max — debounce 600ms
    this.prixMaxControl.valueChanges.pipe(
      debounceTime(600),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.page = 0;
      this.loadProducts();
    });

    // Toggle promo — immédiat
    this.promoControl.valueChanges.pipe(
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.page = 0;
      this.loadProducts();
    });

    // Tri — immédiat
    this.sortByControl.valueChanges.pipe(
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.page = 0;
      this.loadProducts();
    });

    this.sortDirControl.valueChanges.pipe(
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.page = 0;
      this.loadProducts();
    });
  }

  private loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: () => {
        console.error('Erreur lors du chargement des catégories');
      }
    });
  }
}
