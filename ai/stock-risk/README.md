# FD-33 — Bonus IA : risque de rupture de stock à 7 jours

Story Jira : **FD-33** « Prédire le risque de rupture de stock à 7 jours » (Epic FD-4, Sprint 2).
Question posée au modèle : **« Un produit risque-t-il d'être en rupture dans les sept prochains jours ? »**
Classe **0** = pas de risque de rupture · Classe **1** = risque de rupture.

## Lancer le projet

```bash
cd ai/stock-risk
pip install -r requirements.txt
python generate_data.py      # -> data/stock_dataset.csv (graine 42, reproductible)
python train.py              # -> reports/metrics.json, reports/confusion_*.png, model/stock_risk_model.joblib
python -m pytest -q          # 5 tests : service + qualité du modèle
python service.py            # service HTTP sur http://localhost:5001
```

Le fichier du modèle (`model/`, 7,6 Mo) n'est pas versionné : `train.py` le recrée à l'identique.

## 1. Données (synthétiques)

Les données sont **synthétiques** : l'application ne dispose pas encore d'un historique de ventes suffisant.
4 000 lignes, une ligne = un produit FermeDirecte à une date donnée.

| Variable | Construction |
|---|---|
| `categorie` | legumes, fruits, produits_laitiers, oeufs, miel, huile_olive (tirage uniforme) |
| `saison` | hiver, printemps, ete, automne (tirage uniforme) |
| `ventes_moy_jour` | moyenne des ventes sur 30 jours : loi normale autour d'une valeur typique par catégorie (écart-type 35 %) |
| `stock_actuel` | loi gamma (forme 2, échelle = 5 jours de ventes) : de 0 à ~40 jours de couverture |
| `commandes_en_cours` | commandes non encore expédiées : loi de Poisson (0,6 jour de ventes) |
| `delai_reappro_jours` | 1 à 14 jours (uniforme) |
| `promotion` | 1 dans 20 % des cas |

### Règle de construction de la cible

La cible **n'est pas tirée au hasard** : on **simule les 7 jours suivants** jour par jour.

1. Stock libre = `stock_actuel − commandes_en_cours`.
2. Demande journalière réelle = `ventes_moy_jour` × facteur de saison de la catégorie × 1,5 si promotion × bruit (±15 %).
3. Chaque jour, on retire une demande tirée selon une loi de Poisson ; le réapprovisionnement (5 à 15 jours de ventes) arrive le jour `delai_reappro_jours` s'il est ≤ 7.
4. `rupture_7j = 1` si le stock libre atteint 0 avant la fin du 7e jour, sinon 0.

### Répartition des classes

| Classe | Part |
|---|---|
| 0 — pas de risque | 62,5 % |
| 1 — risque de rupture | 37,5 % |

## 2. Protocole de validation

- Séparation **entraînement / test stratifiée 75 % / 25 %** (3 000 / 1 000 lignes, graine 42).
- Modèle : **forêt aléatoire** (300 arbres, `class_weight="balanced"`), variable ajoutée `jours_couverture = stock libre / ventes moyennes`.
- Référence : **règle à seuil** « rupture si `jours_couverture` < 7 ».

### Résultats sur le jeu de test (1 000 produits, 375 ruptures)

| | Précision « rupture » | Rappel « rupture » | F1 « rupture » | Exactitude |
|---|---|---|---|---|
| **Modèle forêt aléatoire** | **0,880** | **0,923** | **0,901** | **0,924** |
| Règle seuil 7 jours | 0,711 | 0,893 | 0,792 | 0,824 |

Matrices de confusion (lignes = réel, colonnes = prédit) :

| Modèle | Prédit 0 | Prédit 1 |  | Règle | Prédit 0 | Prédit 1 |
|---|---|---|---|---|---|---|
| **Réel 0** | 578 (VN) | 47 (FP) |  | **Réel 0** | 489 (VN) | 136 (FP) |
| **Réel 1** | 29 (FN) | 346 (VP) |  | **Réel 1** | 40 (FN) | 335 (VP) |

Le modèle divise par près de 3 les fausses alertes (47 contre 136) tout en manquant moins de ruptures (29 contre 40).

### Analyse des erreurs du modèle

- **47 faux positifs** : couverture médiane de 5,3 jours et délai médian de 7 jours. Ce sont des produits dont le stock est bas mais dont le réapprovisionnement arrive juste à temps ; souvent des fruits, dont la demande varie fortement selon la saison.
- **29 faux négatifs** : couverture médiane de 8,1 jours, 28 % en promotion, délai médian de 8 jours. La demande des 7 jours a dépassé la moyenne (promotion, saison, bruit) alors que le stock semblait suffisant ; cas fréquent pour l'huile d'olive, très saisonnière.
- La règle simple se trompe surtout quand le **réapprovisionnement arrive vite** (FP, délai médian 3 jours) ou quand une **promotion** fait monter la demande (FN, 42 % en promotion) : deux informations qu'elle ignore et que le modèle exploite.

Variables les plus utiles : `jours_couverture` (0,50), `stock_actuel` (0,18), `delai_reappro_jours` (0,18).

## 3. Intégration : service HTTP

`POST /predict` reçoit un produit et renvoie la classe, la probabilité, les jours de couverture et la décision de la règle simple, pour comparaison. Les entrées sont contrôlées : champ manquant, valeur négative, catégorie inconnue → HTTP 400.

```json
{"stock_actuel": 12, "ventes_moy_jour": 6, "delai_reappro_jours": 10,
 "commandes_en_cours": 2, "promotion": 0, "categorie": "legumes", "saison": "hiver"}
→ {"classe": 1, "libelle": "Risque de rupture", "probabilite_rupture": 0.989, "jours_couverture": 1.7, "regle_seuil_7j": 1}
```

Le tableau de bord vendeur de FermeDirecte (FD-16, liste « Stock faible ») peut appeler ce service pour afficher le risque à 7 jours à côté de chaque produit.

## 4. Limites

- **Données synthétiques** : les scores mesurent la capacité du modèle à retrouver les règles de la simulation, pas la réalité du marché. Il faudra réentraîner sur l'historique réel des commandes de FermeDirecte avant toute utilisation.
- Les facteurs de saison et la part des promotions sont des hypothèses de l'équipe.
- Pas de prise en compte des jours fériés, de la météo ni des produits périssables (date limite).
- Le service n'a pas d'authentification : il doit rester interne, derrière le backend Spring Boot.
