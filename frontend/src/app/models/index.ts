// ============================================================
// FermeDirecte — TypeScript Models
// ============================================================

// --- Auth ---
export interface LoginRequest {
  email: string;
  motDePasse: string;
}

export interface RegisterRequest {
  prenom: string;
  nom: string;
  email: string;
  telephone?: string;
  motDePasse: string;
  role: 'CUSTOMER' | 'SELLER';
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: number;
  email: string;
  role: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  resetToken: string;
}

export interface ResetPasswordRequest {
  token: string;
  nouveauMotDePasse: string;
}

// --- Category ---
export interface Category {
  id: number;
  nom: string;
  description?: string;
  parentId?: number;
  sousCategories?: Category[];
}

export interface CategoryRequest {
  nom: string;
  description?: string;
  parentId?: number;
}

// --- Product ---
export interface ProductVariant {
  id?: number;
  nom: string;
  prix: number;
  stock: number;
}

export interface Product {
  id: number;
  nom: string;
  description?: string;
  prix: number;
  prixPromo?: number;
  stock: number;
  unite?: string;
  imageUrl?: string;
  category?: string;
  categoryId?: number;
  nomVendeur?: string;
  noteMoyenne: number;
  nombreAvis: number;
  actif: boolean;
  variantes?: ProductVariant[];
  dateCreation?: string;
}

export interface ProductRequest {
  nom: string;
  description?: string;
  prix: number;
  prixPromo?: number;
  stock: number;
  unite?: string;
  imageUrl?: string;
  categoryId?: number;
  variantes?: ProductVariant[];
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// --- Cart ---
export interface CartLine {
  id: number;
  produitId: number;
  nomProduit: string;
  imageUrl?: string;
  infoVariante?: string;
  prixUnitaire: number;  // mappé depuis "prix" du backend
  prix: number;          // champ réel renvoyé par le backend
  quantite: number;
  sousTotal: number;
}

export interface Cart {
  id: number;
  lignes: CartLine[];
  sousTotal: number;
  remise: number;
  total: number;
  fraisLivraison?: number;
  codeCoupon?: string;
}

export interface AddToCartRequest {
  produitId: number;
  varianteId?: number;
  quantite: number;
}

// --- Address ---
export interface Address {
  id?: number;
  prenom: string;
  nom: string;
  rue: string;
  codePostal: string;
  ville: string;
  gouvernorat?: string;
  pays: string;
  telephone?: string;
  instructions?: string;
  principale?: boolean;
  principal?: boolean;  // Alias pour compatibilité backend
  sauvegarder?: boolean;
}

// --- Order ---
export interface OrderLine {
  id: number;
  produitId: number;
  nomProduit: string;
  imageUrl?: string;
  infoVariante?: string;
  prixUnitaire: number;
  quantite: number;
  sousTotal: number;
}

export interface Order {
  id: number;
  numeroCommande: string;
  dateCommande: string;
  statut: string;
  statutPaiement?: string;
  adresseLivraison: Address;
  lignes: OrderLine[];
  sousTotal: number;
  remise: number;
  fraisLivraison: number;
  totalTTC: number;
  modePaiement?: string;
  notes?: string;
  // Infos client (renvoyées par le backend)
  clientId?: number;
  nomClient?: string;
  prenomClient?: string;
  emailClient?: string;
  telephoneClient?: string;
  // Adresse de livraison à plat
  adresseId?: number;
  adressePrenom?: string;
  adresseNom?: string;
  adresseRue?: string;
  adresseVille?: string;
  adresseCodePostal?: string;
  adressePays?: string;
  adresseGouvernorat?: string;
  adresseTelephone?: string;
}

export interface OrderRequest {
  adresse: Address;
  modePaiement: string;
  codeCoupon?: string;
  notes?: string;
}

// --- Review ---
export interface Review {
  id: number;
  note: number;
  commentaire?: string;
  nomAuteur: string;    // utilisé dans product-details (champ renvoyé par backend = nomClient)
  nomClient?: string;   // alias backend
  nomProduit?: string;
  produitId?: number;
  dateCreation: string;
  approuve?: boolean;
}

export interface ReviewRequest {
  produitId: number;
  note: number;
  commentaire?: string;
}

// --- User Profile ---
export interface UserProfile {
  id: number;
  email: string;
  prenom: string;
  nom: string;
  telephone?: string;
  role: string;
  dateCreation: string;
  adresses: Address[];
}

export interface UserProfileRequest {
  prenom: string;
  nom: string;
  email: string;
  telephone?: string;
}

// --- Dashboard ---
export interface AdminDashboard {
  totalUtilisateurs: number;
  totalCommandes: number;
  totalProduits: number;
  chiffreAffairesGlobal: number;
  
  // Croissances (%)
  croissanceUtilisateurs?: number;
  croissanceCommandes?: number;
  croissanceProduits?: number;
  croissanceCA?: number;
  
  commandesRecentes: any[];
  produitsRecents?: any[];
  ventesParCategorie?: { categorie: string; total: number }[];
  topProduits?: any[];
  
  // Données pour les graphiques
  revenusParMois?: Array<{ mois: string; annee: number; revenu: number }>;
  commandesParStatut?: { EN_ATTENTE: number; EN_COURS: number; LIVRE: number; ANNULE: number };
  utilisateursParRole?: { CUSTOMER: number; SELLER: number; ADMIN: number };
}

export interface SellerDashboard {
  totalProduits: number;
  commandesEnAttente: number;
  revenuTotal: number;
  produitsStockFaible: number;
  stockFaible: Array<{ id: number; nom: string; stock: number; prix: number }>;
  commandesRecentes: Array<{ id: number; numeroCommande: string; statut: string; totalTTC: number; dateCommande: string }>;
  revenusParJour: Array<{ date: string; revenu: number }>;
  statistiquesCommandes: {
    total: number;
    enAttente: number;
    confirmees: number;
    enLivraison: number;
    livrees: number;
    annulees: number;
  };
  topProduits?: Array<{ nomProduit: string; quantiteVendue: number; chiffreAffaires: number }>;
}

// --- Coupon ---
export * from './coupon.model';

// --- Notifications ---
export type NotificationType = 'ORDER_UPDATE' | 'PROMO' | 'STOCK' | 'MESSAGE' | 'SYSTEM';

export interface Notification {
  id: number;
  titre: string;
  message: string;
  type: NotificationType;
  lien?: string;
  lue: boolean;
  dateCreation: string;
}

export interface NotificationCount {
  total: number;
  nonLues: number;
}
