# 🌿 FermeDirecte — Marché Agricole Tunisien

> Plateforme e-commerce qui connecte les producteurs locaux tunisiens directement avec les consommateurs.

🌐 **Site en ligne :** [fermedirect-ab9b5.web.app](https://fermedirect-ab9b5.web.app)

---

## 📸 Aperçu

| Page d'accueil | Catalogue | Panier | Dashboard Admin |
|---|---|---|---|
| Hero banner + Top produits | Filtres + Pagination | Récapitulatif moderne | Graphiques + KPIs |

---

## ✨ Fonctionnalités

### 👤 Côté Client
- ✅ Inscription / Connexion avec JWT
- ✅ Catalogue produits avec filtres (catégorie, prix, promo, recherche)
- ✅ Panier dynamique avec prix unitaire et total par ligne
- ✅ Checkout avec adresse de livraison et code promo
- ✅ Suivi de commandes en temps réel (barre de progression)
- ✅ Avis produits (note + commentaire)
- ✅ Notifications en temps réel (polling 30s)
- ✅ Profil utilisateur avec gestion d'adresses

### 🏪 Côté Vendeur
- ✅ Dashboard avec graphiques (revenus, commandes, stock)
- ✅ Gestion des produits (CRUD + variantes)
- ✅ Suivi des commandes contenant ses produits
- ✅ Système de coupons (% réduction, montant fixe, livraison gratuite)
- ✅ Alertes stock faible

### 🔧 Côté Admin
- ✅ Dashboard analytique complet (CA, croissance, top produits)
- ✅ Gestion des utilisateurs, catégories, commandes
- ✅ Modération des avis clients (activer / désactiver)
- ✅ Gestion des coupons globaux et vendeurs
- ✅ Mise à jour des statuts de commande

---

## 🛠️ Stack Technique

### Backend
| Technologie | Usage |
|---|---|
| **Spring Boot 3.2** | Framework principal |
| **Spring Security + JWT** | Authentification & autorisation |
| **Spring Data JPA / Hibernate** | ORM & accès base de données |
| **MySQL** | Base de données relationnelle |
| **Maven** | Gestion des dépendances |

### Frontend
| Technologie | Usage |
|---|---|
| **Angular 16** | Framework SPA |
| **Angular Material** | Composants UI |
| **ng2-charts (Chart.js)** | Graphiques dashboard |
| **RxJS** | Programmation réactive |
| **SCSS** | Styles avancés |

### Déploiement
| Service | Usage |
|---|---|
| **Railway** | Backend Spring Boot + MySQL |
| **Firebase Hosting** | Frontend Angular |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Firebase Hosting                   │
│              Angular 16 (SPA)                        │
│   fermedirect-ab9b5.web.app                         │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP REST API
                       ▼
┌─────────────────────────────────────────────────────┐
│                    Railway                           │
│           Spring Boot 3.2 (REST API)                │
│   springbootfermedirect-production.up.railway.app   │
└──────────────────────┬──────────────────────────────┘
                       │ JPA / Hibernate
                       ▼
┌─────────────────────────────────────────────────────┐
│                Railway MySQL                         │
│           Base de données relationnelle              │
└─────────────────────────────────────────────────────┘
```

---

## 📊 Modèle de données principal

```
User ──── SellerProfile ──── Product ──── Category
 │                               │
 ├── Cart ──── CartItem ──────────┤
 │                               │
 ├── Order ──── OrderItem ────────┤
 │       └── Address             │
 │       └── Coupon              │
 │                               │
 └── Review ─────────────────────┘
```

---

## 🚀 Lancer le projet en local

### Prérequis
- Java 17+
- Node.js 18+
- MySQL (XAMPP)
- Angular CLI

### Backend
```bash
cd backend
mvn spring-boot:run
# API disponible sur http://localhost:8081
```

### Frontend
```bash
cd frontend
npm install
npm start
# App disponible sur http://localhost:4200
```

---

## 👥 Comptes de test

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | admin@fermedirecte.tn | password123 |
| Vendeur | ferme.oliviers@gmail.com | password123 |
| Client | client1@gmail.com | password123 |

---

## 📁 Structure du projet

```
FermeDirecte/
├── backend/                    # Spring Boot API
│   ├── src/main/java/
│   │   └── com/FermeDirecte/
│   │       ├── controller/     # REST Controllers
│   │       ├── service/        # Logique métier
│   │       ├── entity/         # Entités JPA
│   │       ├── repository/     # Spring Data JPA
│   │       ├── dto/            # Data Transfer Objects
│   │       ├── security/       # JWT + Spring Security
│   │       └── config/         # Configuration
│   └── Dockerfile
│
└── frontend/                   # Angular App
    └── src/app/
        ├── components/         # Composants Angular
        ├── services/           # Services HTTP
        ├── models/             # Interfaces TypeScript
        ├── guards/             # Route Guards
        └── interceptors/       # HTTP Interceptors
```

---

## 🔐 Sécurité

- Authentification **JWT** (Access Token + Refresh Token)
- **Spring Security** avec rôles (ADMIN, SELLER, CUSTOMER)
- **CORS** configuré pour Firebase
- Mots de passe hashés avec **BCrypt**
- Validation des données avec **Bean Validation**

---

## 📄 Licence

Projet académique — FermeDirecte © 2026
