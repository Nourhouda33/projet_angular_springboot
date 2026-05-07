import { Component, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { NotificationService } from '../../services/notification.service';
import { CategoryService } from '../../services/category.service';
import { Category } from '../../models';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class LayoutComponent implements OnInit {

  cartCount: number = 0;
  isMobile: boolean = false;
  sidebarCollapsed: boolean = false;
  isScrolled: boolean = false;
  searchFocused: boolean = false;

  // Catégories pour le dropdown navbar
  categories: Category[] = [];
  selectedCategoryId: number | null = null;
  selectedCategoryName: string = 'Toutes catégories';
  categoryDropdownOpen: boolean = false;

  constructor(
    public authService: AuthService,
    private cartService: CartService,
    private notifService: NotificationService,
    private categoryService: CategoryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkMobile();
    this.initializeCart();
    this.loadCategories();
    if (this.authService.isLoggedIn()) {
      this.notifService.startPolling();
    }
    this.sidebarCollapsed = this.isMobile;
  }

  private loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (cats) => { this.categories = cats; },
      error: () => {}
    });
  }

  private initializeCart(): void {
    if (this.authService.isLoggedIn()) {
      this.cartService.getCartCount$().subscribe(count => {
        this.cartCount = count;
      });
      this.cartService.getCart().subscribe();
    }
  }

  @HostListener('window:resize')
  checkMobile(): void {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth < 769;
    if (!wasMobile && this.isMobile) {
      this.sidebarCollapsed = true;
    } else if (wasMobile && !this.isMobile) {
      this.sidebarCollapsed = false;
    }
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled = window.scrollY > 10;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.navbar__search-outer')) {
      this.categoryDropdownOpen = false;
    }
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  onNavClick(): void {
    if (this.isMobile) {
      this.sidebarCollapsed = true;
    }
  }

  toggleCategoryDropdown(): void {
    this.categoryDropdownOpen = !this.categoryDropdownOpen;
  }

  selectCategory(cat: Category | null): void {
    this.selectedCategoryId = cat ? cat.id : null;
    this.selectedCategoryName = cat ? cat.nom : 'Toutes catégories';
    this.categoryDropdownOpen = false;
  }

  /** Recherche avec texte + catégorie sélectionnée */
  onSearchEnter(query: string): void {
    const q = (query || '').trim();
    const params: any = {};
    if (q) params['search'] = q;
    if (this.selectedCategoryId) params['categoryId'] = this.selectedCategoryId;
    this.router.navigate(['/products'], { queryParams: params });
    this.searchFocused = false;
  }

  goToProducts(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.onSearchEnter(input.value);
    input.value = '';
  }

  goToCart(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/cart']);
    } else {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/cart' } });
    }
  }

  logout(): void {
    this.cartService.resetCount();
    this.notifService.stopPolling();
    this.authService.logout();
  }

  get userEmail(): string { return this.authService.getUser()?.email ?? ''; }
  get userFirstName(): string { return this.userEmail.split('@')[0] || 'Utilisateur'; }
  get userInitials(): string { return this.userFirstName.substring(0, 2).toUpperCase(); }
  get userRoleKey(): string { return this.authService.getRole() ?? 'CUSTOMER'; }
  get userRole(): string {
    return ({ ADMIN: 'Admin', SELLER: 'Vendeur', CUSTOMER: 'Acheteur' })[this.userRoleKey] ?? this.userRoleKey;
  }
}
