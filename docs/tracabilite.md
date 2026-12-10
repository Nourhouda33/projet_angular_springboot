# Traçabilité Jira → Git → code → tests

Projet Jira : FermeDirecte (clé **FD**) — https://oussema-mekki.atlassian.net/jira/software/projects/FD/boards/2

Chaque Story Jira a sa branche `feature/FD-xx-…`, un commit qui commence par sa clé et un merge dans `master`.
Pour retrouver l'historique d'une Story : `git log --oneline --grep="FD-10"`.

## Epics

| Clé | Epic |
| --- | --- |
| FD-1 | Comptes et sécurité |
| FD-2 | Catalogue et recherche |
| FD-3 | Panier, commandes et stock |
| FD-4 | Espace vendeur, administration et fidélisation |

## Stories

| Story | Titre | Sprint | Branche | Fichiers principaux | Tests Xray |
| --- | --- | --- | --- | --- | --- |
| FD-5 | Inscription et connexion sécurisée (JWT) | 1 | `feature/FD-5-auth-jwt` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/AuthController.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/service/AuthService.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/security/JwtService.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/filter/JwtAuthFilter.java`<br>`frontend/src/app/components/login`<br>`frontend/src/app/components/register` | FD-17, FD-18 |
| FD-6 | Accès aux fonctions selon le rôle | 1 | `feature/FD-6-roles` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/config/SecurityConfig.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/config/OpenApiConfig.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/UserController.java`<br>`frontend/src/app/guards`<br>`frontend/src/app/components/users` | FD-19 |
| FD-7 | Consulter le catalogue des produits | 1 | `feature/FD-7-catalogue` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/ProductController.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/service/ProductService.java`<br>`frontend/src/app/components/products`<br>`frontend/src/app/components/product-details` | — |
| FD-8 | Rechercher et filtrer les produits | 1 | `feature/FD-8-recherche-filtres` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/ProductController.java (GET /, /search)`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/CategoryController.java`<br>`frontend/src/app/components/products` | FD-20, FD-21 |
| FD-9 | Gérer mon panier | 1 | `feature/FD-9-panier` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/CartController.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/service/CartService.java`<br>`frontend/src/app/components/cart` | FD-22 |
| FD-10 | Passer une commande avec mise à jour du stock | 1 | `feature/FD-10-commande-stock` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/OrderController.java (POST)`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/service/OrderService.java`<br>`frontend/src/app/components/checkout` | FD-23, FD-24, FD-25 |
| FD-11 | Payer la commande à la livraison | 2 | `feature/FD-11-paiement` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/OrderController.java (PATCH /{id}/status)`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/service/OrderService.java` | FD-29 |
| FD-12 | Suivre mes commandes et être notifié | 2 | `feature/FD-12-suivi-notifications` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/OrderController.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/NotificationController.java`<br>`frontend/src/app/components/orders`<br>`frontend/src/app/components/notifications` | — |
| FD-13 | Gérer mes produits et mon stock (vendeur) | 2 | `feature/FD-13-produits-vendeur` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/ProductController.java (seller)`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/dto/product/ProductRequest.java`<br>`frontend/src/app/components/manage-products` | FD-26 |
| FD-14 | Appliquer un coupon de réduction | 2 | `feature/FD-14-coupons` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/CouponController.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/service/CouponService.java`<br>`frontend/src/app/components/seller-coupons`<br>`frontend/src/app/components/admin-coupons`<br>`frontend/src/app/components/coupon-form` | FD-27, FD-28 |
| FD-15 | Laisser un avis sur un produit acheté | 2 | `feature/FD-15-avis` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/ReviewController.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/service/ReviewService.java`<br>`frontend/src/app/components/admin-reviews` | — |
| FD-16 | Consulter les tableaux de bord administrateur et vendeur | 2 | `feature/FD-16-dashboard` | `backend/src/main/java/com/FermeDirecte/FermeDirecte/controller/DashboardController.java`<br>`backend/src/main/java/com/FermeDirecte/FermeDirecte/service/DashboardService.java`<br>`frontend/src/app/components/dashboard` | — |
| FD-33 | Prédire le risque de rupture de stock à 7 jours (bonus IA) | 2 | `feature/FD-33-risque-rupture` | `ai/stock-risk/generate_data.py`<br>`ai/stock-risk/train.py`<br>`ai/stock-risk/service.py`<br>`ai/stock-risk/test_service.py`<br>`ai/stock-risk/README.md` | FD-34, FD-35, FD-36 |

## Definition of Done

1. Le code est fusionné sur la branche principale via une branche nommée avec la clé Jira.
2. Les messages de commit contiennent la clé Jira de la Story.
3. Tous les critères d'acceptation Given–When–Then sont vérifiés.
4. Les tests Xray liés à la Story sont exécutés et le résultat (PASS/FAIL) est enregistré.
5. Les routes API concernées sont documentées dans Swagger.
6. La fonction est démontrée au Product Owner en Sprint Review.
7. Le ticket est passé à « Terminé » sur le Board.

## Fichiers d'import

- `docs/jira/FermeDirecte_Jira_backlog_import.csv` : backlog (Epics + Stories).
- `docs/jira/FermeDirecte_Xray_tests_import.csv` : 13 cas de test Xray (étapes, données, résultats attendus, Story liée).

Les clés de test FD-17 à FD-29 ont été attribuées à l'import dans Xray. Les tests du bonus IA (FD-34 à FD-36) ont été créés directement dans Xray, ajoutés au Test Plan FD-30 et à l'exécution TE-2 (FD-32).
