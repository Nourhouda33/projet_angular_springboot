import { Component, OnInit, ViewChild, AfterViewInit, TemplateRef } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { OrderService } from '../../services/order.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { Order } from '../../models';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss']
})
export class OrdersComponent implements OnInit, AfterViewInit {

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('clientDialog') clientDialogRef!: TemplateRef<any>;
  @ViewChild('customerOrderDialog') customerOrderDialogRef!: TemplateRef<any>;

  // Table
  dataSource: MatTableDataSource<Order> = new MatTableDataSource<Order>();
  displayedColumns: string[] = ['numeroCommande', 'dateCommande', 'montantTotal', 'statut'];
  isLoading = true;

  // Filtres
  selectedStatus = '';
  searchText = '';
  private allOrders: Order[] = [];

  // Dialog client
  selectedOrder: Order | null = null;
  private dialogRef: MatDialogRef<any> | null = null;
  cancellingFromDialog = false;

  // Édition client
  editingClient = false;
  savingClient = false;
  clientForm: FormGroup = new FormGroup({
    prenom:    new FormControl('', Validators.required),
    nom:       new FormControl('', Validators.required),
    email:     new FormControl('', [Validators.required, Validators.email]),
    telephone: new FormControl('')
  });

  // Édition adresse
  editingAddress = false;
  savingAddress = false;
  addressForm: FormGroup = new FormGroup({
    prenom:      new FormControl(''),
    nom:         new FormControl(''),
    rue:         new FormControl('', Validators.required),
    ville:       new FormControl('', Validators.required),
    codePostal:  new FormControl('', Validators.required),
    gouvernorat: new FormControl(''),
    pays:        new FormControl('', Validators.required),
    telephone:   new FormControl('')
  });

  // Statuts disponibles
  availableStatuses = [
    { value: 'PENDING',    label: 'En attente' },
    { value: 'PAID',       label: 'Confirmé' },
    { value: 'PROCESSING', label: 'En préparation' },
    { value: 'SHIPPED',    label: 'En livraison' },
    { value: 'DELIVERED',  label: 'Livré' },
    { value: 'CANCELLED',  label: 'Annulé' }
  ];

  constructor(
    private orderService: OrderService,
    private userService: UserService,
    public authService: AuthService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.initializeColumns();
    this.loadOrders();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  // ── Colonnes selon le rôle ──
  private initializeColumns(): void {
    if (this.authService.isAdmin() || this.authService.isSeller()) {
      this.displayedColumns = [
        'numeroCommande', 'dateCommande', 'client',
        'montantTotal', 'statutPaiement', 'statut', 'actions'
      ];
    } else {
      this.displayedColumns = [
        'numeroCommande', 'dateCommande', 'montantTotal', 'statut', 'cancelAction'
      ];
    }
  }

  // ── Chargement des commandes ──
  private loadOrders(): void {
    this.isLoading = true;
    const op = this.authService.isAdmin()
      ? this.orderService.getAllOrders()
      : this.authService.isSeller()
        ? this.orderService.getSellerOrders()
        : this.orderService.getMyOrders();

    op.subscribe({
      next: (orders) => {
        this.allOrders = orders.sort((a, b) =>
          new Date(b.dateCommande).getTime() - new Date(a.dateCommande).getTime()
        );
        this.dataSource.data = this.allOrders;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.snackBar.open('Erreur lors du chargement des commandes', 'Fermer', { duration: 2500 });
      }
    });
  }

  // ── Filtres ──
  applyFilters(): void {
    const search = this.searchText.toLowerCase().trim();
    this.dataSource.data = this.allOrders.filter(o => {
      const matchSearch = !search ||
        o.numeroCommande.toLowerCase().includes(search) ||
        (o.prenomClient || '').toLowerCase().includes(search) ||
        (o.nomClient || '').toLowerCase().includes(search) ||
        (o.emailClient || '').toLowerCase().includes(search) ||
        this.getStatusLabel(o.statut).toLowerCase().includes(search);
      const matchStatus = !this.selectedStatus || o.statut === this.selectedStatus;
      return matchSearch && matchStatus;
    });
  }

  // ── Ouvrir dialog coordonnées client ──
  openClientDialog(order: Order): void {
    this.selectedOrder = order;
    this.editingClient = false;
    this.editingAddress = false;

    // Pré-remplir les formulaires
    this.clientForm.patchValue({
      prenom:    order.prenomClient || '',
      nom:       order.nomClient || '',
      email:     order.emailClient || '',
      telephone: order.telephoneClient || ''
    });
    this.addressForm.patchValue({
      prenom:      order.adressePrenom || '',
      nom:         order.adresseNom || '',
      rue:         order.adresseRue || '',
      ville:       order.adresseVille || '',
      codePostal:  order.adresseCodePostal || '',
      gouvernorat: order.adresseGouvernorat || '',
      pays:        order.adressePays || '',
      telephone:   order.adresseTelephone || ''
    });

    this.dialogRef = this.dialog.open(this.clientDialogRef, {
      width: '680px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      panelClass: 'client-dialog'
    });
  }

  // ── Ouvrir détail commande (clic sur la ligne) — ADMIN/SELLER ──
  openOrderDetail(order: Order): void {
    this.openClientDialog(order);
  }

  // ── Ouvrir détail commande — CUSTOMER ──
  openCustomerOrderDetail(order: Order): void {
    this.selectedOrder = order;
    this.cancellingFromDialog = false;
    this.dialogRef = this.dialog.open(this.customerOrderDialogRef, {
      width: '600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      panelClass: 'customer-order-dialog'
    });
  }

  // ── Annuler depuis le dialog client ──
  cancelOrderFromDialog(): void {
    if (!this.selectedOrder) return;
    this.cancellingFromDialog = true;
    this.orderService.cancelOrder(this.selectedOrder.id).subscribe({
      next: (updated) => {
        this.cancellingFromDialog = false;
        this.syncOrderInList(updated);
        Object.assign(this.selectedOrder!, updated);
        this.snackBar.open('Commande annulée avec succès', 'Fermer', { duration: 3000 });
      },
      error: (err) => {
        this.cancellingFromDialog = false;
        this.snackBar.open(err.error?.message ?? 'Impossible d\'annuler', 'Fermer', { duration: 3000 });
      }
    });
  }

  // ── Vérifier si une étape est passée (pour la barre de progression) ──
  isStepDone(step: string): boolean {
    const order = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
    const currentIdx = order.indexOf(this.selectedOrder?.statut ?? '');
    const stepIdx = order.indexOf(step);
    return currentIdx > stepIdx;
  }

  // ── Sauvegarder infos client ──
  saveClientInfo(): void {
    if (!this.selectedOrder || !this.clientForm.valid) return;
    this.savingClient = true;

    const { prenom, nom, email, telephone } = this.clientForm.value;

    this.userService.updateUserById(this.selectedOrder.clientId!, {
      prenom, nom, email, telephone
    }).subscribe({
      next: () => {
        this.savingClient = false;
        this.editingClient = false;
        // Mettre à jour localement
        this.selectedOrder!.prenomClient = prenom;
        this.selectedOrder!.nomClient = nom;
        this.selectedOrder!.emailClient = email;
        this.selectedOrder!.telephoneClient = telephone;
        // Mettre à jour dans la liste
        this.syncOrderInList(this.selectedOrder!);
        this.snackBar.open('Informations client mises à jour', 'Fermer', { duration: 2500 });
      },
      error: (err) => {
        this.savingClient = false;
        this.snackBar.open(err.error?.message ?? 'Erreur lors de la mise à jour', 'Fermer', { duration: 3000 });
      }
    });
  }

  // ── Sauvegarder adresse ──
  saveAddress(): void {
    if (!this.selectedOrder || !this.addressForm.valid) return;
    this.savingAddress = true;

    const v = this.addressForm.value;

    this.orderService.updateDeliveryAddress(this.selectedOrder.id, {
      prenom:      v.prenom,
      nom:         v.nom,
      rue:         v.rue,
      ville:       v.ville,
      codePostal:  v.codePostal,
      gouvernorat: v.gouvernorat,
      pays:        v.pays,
      telephone:   v.telephone
    }).subscribe({
      next: (updated) => {
        this.savingAddress = false;
        this.editingAddress = false;
        // Mettre à jour localement
        Object.assign(this.selectedOrder!, {
          adressePrenom:      v.prenom,
          adresseNom:         v.nom,
          adresseRue:         v.rue,
          adresseVille:       v.ville,
          adresseCodePostal:  v.codePostal,
          adresseGouvernorat: v.gouvernorat,
          adressePays:        v.pays,
          adresseTelephone:   v.telephone
        });
        this.syncOrderInList(this.selectedOrder!);
        this.snackBar.open('Adresse mise à jour', 'Fermer', { duration: 2500 });
      },
      error: (err) => {
        this.savingAddress = false;
        this.snackBar.open(err.error?.message ?? 'Erreur lors de la mise à jour', 'Fermer', { duration: 3000 });
      }
    });
  }

  // ── Mise à jour statut ──
  updateStatus(order: Order, statut: string): void {
    this.orderService.updateStatus(order.id, statut).subscribe({
      next: (updated) => {
        this.syncOrderInList(updated);
        if (this.selectedOrder?.id === updated.id) {
          Object.assign(this.selectedOrder, updated);
        }
        this.snackBar.open('Statut mis à jour', 'Fermer', { duration: 2000 });
      },
      error: () => {
        this.snackBar.open('Erreur lors de la mise à jour du statut', 'Fermer', { duration: 2500 });
      }
    });
  }

  // ── Annuler commande ──
  cancelOrder(order: Order): void {
    if (!confirm(`Annuler la commande ${order.numeroCommande} ?`)) return;
    this.orderService.cancelOrder(order.id).subscribe({
      next: (updated) => {
        this.syncOrderInList(updated);
        this.snackBar.open('Commande annulée', 'Fermer', { duration: 2500 });
      },
      error: (err) => {
        this.snackBar.open(err.error?.message ?? 'Impossible d\'annuler', 'Fermer', { duration: 3000 });
      }
    });
  }

  canCancel(order: Order): boolean {
    return order.statut === 'PENDING' || order.statut === 'PAID';
  }

  // ── Sync liste après modification ──
  private syncOrderInList(updated: Order): void {
    const idx = this.allOrders.findIndex(o => o.id === updated.id);
    if (idx > -1) {
      this.allOrders[idx] = { ...this.allOrders[idx], ...updated };
    }
    const idx2 = this.dataSource.data.findIndex(o => o.id === updated.id);
    if (idx2 > -1) {
      const data = [...this.dataSource.data];
      data[idx2] = { ...data[idx2], ...updated };
      this.dataSource.data = data;
    }
  }

  // ── Helpers statut ──
  getStatusClass(statut: string): string {
    const map: Record<string, string> = {
      PENDING: 'status-pending', PAID: 'status-confirmed',
      PROCESSING: 'status-processing', SHIPPED: 'status-shipping',
      DELIVERED: 'status-delivered', CANCELLED: 'status-cancelled'
    };
    return map[statut] ?? '';
  }

  getStatusLabel(statut: string): string {
    return this.availableStatuses.find(s => s.value === statut)?.label ?? statut;
  }

  getStatusIcon(statut: string): string {
    const map: Record<string, string> = {
      PENDING: 'schedule', PAID: 'check_circle', PROCESSING: 'settings',
      SHIPPED: 'local_shipping', DELIVERED: 'done_all', CANCELLED: 'cancel'
    };
    return map[statut] ?? 'help';
  }

  getPaymentClass(p?: string): string {
    const map: Record<string, string> = {
      PENDING: 'payment-pending', PAID: 'payment-paid', REFUNDED: 'payment-refunded'
    };
    return map[p ?? 'PENDING'] ?? '';
  }

  getPaymentLabel(p?: string): string {
    const map: Record<string, string> = {
      PENDING: 'En attente', PAID: 'Payé', REFUNDED: 'Remboursé'
    };
    return map[p ?? 'PENDING'] ?? 'En attente';
  }
}
