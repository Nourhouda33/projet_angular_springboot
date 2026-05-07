// Angular core imports
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

// Chart.js imports
import { ChartConfiguration, ChartData } from 'chart.js';

// Services
import { DashboardService } from '../../services/dashboard.service';
import { AuthService } from '../../services/auth.service';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';

// Models
import { AdminDashboard, SellerDashboard, Category, Product } from '../../models';

/** Catégorie enrichie avec emoji pour l'affichage */
interface CategoryDisplay extends Category {
  emoji: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  // ── State ──
  isLoading = true;
  productsLoading = true;

  // ── Data ──
  adminData: AdminDashboard | null = null;
  sellerData: SellerDashboard | null = null;
  featuredProducts: Product[] = [];
  popularCategories: CategoryDisplay[] = [];

  // ── Stats (home page) ──
  stats = { produits: 0, producteurs: 0, livraisons: 0, clients: 0 };

  // ── Admin Charts ──
  adminRevenueChartData!: ChartConfiguration<'line'>['data'];
  adminRevenueChartOptions!: ChartConfiguration<'line'>['options'];
  adminOrdersChartData!: ChartData<'pie'>;
  adminOrdersChartOptions!: ChartConfiguration<'pie'>['options'];
  adminUsersChartData!: ChartData<'doughnut'>;
  adminUsersChartOptions!: ChartConfiguration<'doughnut'>['options'];

  // ── Seller Charts ──
  sellerRevenueChartData!: ChartConfiguration<'line'>['data'];
  sellerRevenueChartOptions!: ChartConfiguration<'line'>['options'];
  sellerOrdersChartData!: ChartData<'pie'>;
  sellerOrdersChartOptions!: ChartConfiguration<'pie'>['options'];

  // ── Emoji map ──
  private readonly EMOJI_MAP: Record<string, string> = {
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

  private readonly CAT_DESC: Record<string, string> = {
    'légumes': 'Produits de saison',
    'fruits': 'De nos vergers',
    'produits laitiers': 'Lait, fromage, yaourt',
    'viandes': 'Élevage local',
    'oeufs': 'Plein air',
    'miel': 'Naturels et artisanaux',
    'huiles': "Pressées à froid",
    'céréales': 'Grains entiers',
  };

  constructor(
    private dashService: DashboardService,
    public authService: AuthService,
    private categoryService: CategoryService,
    private productService: ProductService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.authService.isAdmin()) {
      this.loadAdminDashboard();
    } else if (this.authService.isSeller()) {
      this.loadSellerDashboard();
    } else {
      // Customer or visitor — load home page data
      this.isLoading = false;
      this.loadHomeData();
    }
  }

  // ── Public helpers ──

  getCategoryEmoji(name: string): string {
    const key = (name || '').toLowerCase().trim();
    for (const k of Object.keys(this.EMOJI_MAP)) {
      if (key.includes(k)) return this.EMOJI_MAP[k];
    }
    return '🌾';
  }

  getCategoryDesc(name: string): string {
    const key = (name || '').toLowerCase().trim();
    for (const k of Object.keys(this.CAT_DESC)) {
      if (key.includes(k)) return this.CAT_DESC[k];
    }
    return 'Produits frais';
  }

  hasPromo(product: Product): boolean {
    return !!product.prixPromo && product.prixPromo < product.prix;
  }

  getEffectivePrice(product: Product): number {
    return this.hasPromo(product) ? product.prixPromo! : product.prix;
  }

  getStatusClass(statut: string): string {
    const map: Record<string, string> = {
      PENDING: 'status-pending', PAID: 'status-confirmed',
      PROCESSING: 'status-processing', SHIPPED: 'status-shipping',
      DELIVERED: 'status-delivered', CANCELLED: 'status-cancelled',
      EN_ATTENTE: 'status-pending', CONFIRME: 'status-confirmed',
      EN_LIVRAISON: 'status-shipping', LIVRE: 'status-delivered',
      ANNULE: 'status-cancelled'
    };
    return map[statut] ?? '';
  }

  getStatusLabel(statut: string): string {
    const map: Record<string, string> = {
      PENDING: 'En attente', PAID: 'Confirmé', PROCESSING: 'En préparation',
      SHIPPED: 'En livraison', DELIVERED: 'Livré', CANCELLED: 'Annulé'
    };
    return map[statut] ?? statut;
  }

  // ── Private loaders ──

  private loadHomeData(): void {
    // Load categories
    this.categoryService.getAll().subscribe({
      next: (cats) => {
        this.popularCategories = cats.slice(0, 8).map(c => ({
          ...c,
          emoji: this.getCategoryEmoji(c.nom)
        }));
        // If no categories from API, use defaults
        if (this.popularCategories.length === 0) {
          this.popularCategories = this.getDefaultCategories();
        }
      },
      error: () => {
        this.popularCategories = this.getDefaultCategories();
      }
    });

    // Load featured products
    this.productsLoading = true;
    this.productService.getProducts({ page: 0, size: 6, sortBy: 'dateCreation', sortDir: 'desc' }).subscribe({
      next: (page) => {
        this.featuredProducts = page.content;
        this.stats.produits = page.totalElements;
        this.productsLoading = false;
      },
      error: () => {
        this.featuredProducts = [];
        this.productsLoading = false;
      }
    });
  }

  private getDefaultCategories(): CategoryDisplay[] {
    return [
      { id: 0, nom: 'Légumes', emoji: '🥦' },
      { id: 0, nom: 'Fruits', emoji: '🍎' },
      { id: 0, nom: 'Produits laitiers', emoji: '🥛' },
      { id: 0, nom: 'Viandes', emoji: '🥩' },
      { id: 0, nom: 'Œufs', emoji: '🥚' },
      { id: 0, nom: 'Miel', emoji: '🍯' },
      { id: 0, nom: 'Huiles', emoji: '🫒' },
      { id: 0, nom: 'Céréales', emoji: '🌾' },
    ];
  }

  private loadAdminDashboard(): void {
    this.isLoading = true;
    this.dashService.getAdminDashboard().subscribe({
      next: (data) => {
        this.adminData = data;
        this.initAdminCharts(data);
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  private loadSellerDashboard(): void {
    this.isLoading = true;
    this.dashService.getSellerDashboard().subscribe({
      next: (data) => {
        this.sellerData = data;
        this.initSellerCharts(data);
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  // ── Chart initializers ──

  private initAdminCharts(data: AdminDashboard): void {
    const monthNames = ['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Août','Sep','Oct','Nov','Déc'];
    const labels = data.revenusParMois?.map(r => monthNames[this.monthIndex(r.mois)]) || monthNames;
    const revenues = data.revenusParMois?.map(r => r.revenu) || [];

    this.adminRevenueChartData = {
      labels,
      datasets: [{
        label: "Chiffre d'affaires (DT)",
        data: revenues,
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34,197,94,.1)',
        fill: true, tension: 0.4,
        pointBackgroundColor: '#22c55e',
        pointBorderColor: '#fff', pointBorderWidth: 2,
        pointRadius: 4, pointHoverRadius: 6
      }]
    };

    this.adminRevenueChartOptions = {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'top' },
        tooltip: {
          mode: 'index', intersect: false,
          callbacks: { label: (ctx) => `${ctx.dataset.label}: ${(ctx.parsed.y ?? 0).toFixed(2)} DT` }
        }
      },
      scales: { y: { beginAtZero: true, ticks: { callback: (v) => `${v} DT` } } }
    };

    const cs = data.commandesParStatut || { EN_ATTENTE: 0, EN_COURS: 0, LIVRE: 0, ANNULE: 0 };
    this.adminOrdersChartData = {
      labels: ['En attente', 'En cours', 'Livré', 'Annulé'],
      datasets: [{ data: [cs.EN_ATTENTE||0, cs.EN_COURS||0, cs.LIVRE||0, cs.ANNULE||0],
        backgroundColor: ['#f59e0b','#3b82f6','#22c55e','#ef4444'],
        borderColor: '#fff', borderWidth: 3 }]
    };
    this.adminOrdersChartOptions = {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'right', labels: { padding: 15, font: { size: 12 } } },
        tooltip: { callbacks: { label: (ctx) => {
          const total = (ctx.dataset.data as number[]).reduce((a,b) => a+b, 0);
          const pct = total > 0 ? ((ctx.parsed/total)*100).toFixed(1) : '0.0';
          return `${ctx.label}: ${Math.round(ctx.parsed)} (${pct}%)`;
        }}}
      }
    };

    const us = data.utilisateursParRole || { CUSTOMER: 0, SELLER: 0, ADMIN: 0 };
    this.adminUsersChartData = {
      labels: ['Clients', 'Vendeurs', 'Admins'],
      datasets: [{ data: [us.CUSTOMER||0, us.SELLER||0, us.ADMIN||0],
        backgroundColor: ['#22c55e','#3b82f6','#f59e0b'],
        borderColor: '#fff', borderWidth: 3 }]
    };
    this.adminUsersChartOptions = {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'right', labels: { padding: 15, font: { size: 12 } } },
        tooltip: { callbacks: { label: (ctx) => {
          const total = ctx.dataset.data.reduce((a: number, b: number) => a+b, 0);
          const pct = total > 0 ? ((ctx.parsed/total)*100).toFixed(1) : '0.0';
          return `${ctx.label}: ${Math.round(ctx.parsed)} (${pct}%)`;
        }}}
      }
    };
  }

  private initSellerCharts(data: SellerDashboard): void {
    const labels = data.revenusParJour?.map(r =>
      new Date(r.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
    ) || [];
    const revenues = data.revenusParJour?.map(r => r.revenu) || [];

    this.sellerRevenueChartData = {
      labels,
      datasets: [{
        label: 'Revenus (DT)', data: revenues,
        borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,.1)',
        fill: true, tension: 0.4,
        pointBackgroundColor: '#22c55e', pointBorderColor: '#fff',
        pointBorderWidth: 2, pointRadius: 4, pointHoverRadius: 6
      }]
    };
    this.sellerRevenueChartOptions = {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'top' },
        tooltip: { mode: 'index', intersect: false,
          callbacks: { label: (ctx) => `${ctx.dataset.label}: ${(ctx.parsed.y ?? 0).toFixed(2)} DT` }
        }
      },
      scales: { y: { beginAtZero: true, ticks: { callback: (v) => `${v} DT` } } }
    };

    const s = data.statistiquesCommandes;
    this.sellerOrdersChartData = {
      labels: ['En attente', 'Confirmées', 'En livraison', 'Livrées', 'Annulées'],
      datasets: [{ data: [s?.enAttente||0, s?.confirmees||0, s?.enLivraison||0, s?.livrees||0, s?.annulees||0],
        backgroundColor: ['#f59e0b','#3b82f6','#8b5cf6','#22c55e','#ef4444'],
        borderColor: '#fff', borderWidth: 3 }]
    };
    this.sellerOrdersChartOptions = {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'right', labels: { padding: 15, font: { size: 12 } } },
        tooltip: { callbacks: { label: (ctx) => {
          const total = (ctx.dataset.data as number[]).reduce((a,b) => a+b, 0);
          const pct = total > 0 ? ((ctx.parsed/total)*100).toFixed(1) : '0.0';
          return `${ctx.label}: ${Math.round(ctx.parsed)} (${pct}%)`;
        }}}
      }
    };
  }

  private monthIndex(name: string): number {
    const m: Record<string, number> = {
      JANUARY:0, FEBRUARY:1, MARCH:2, APRIL:3, MAY:4, JUNE:5,
      JULY:6, AUGUST:7, SEPTEMBER:8, OCTOBER:9, NOVEMBER:10, DECEMBER:11
    };
    return m[name?.toUpperCase()] ?? 0;
  }
}
