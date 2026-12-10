"""FD-33 - Génération du jeu de données synthétique "risque de rupture à 7 jours".

Chaque ligne décrit un produit FermeDirecte à une date donnée. La cible n'est pas
tirée au hasard : elle est obtenue en SIMULANT les 7 jours suivants jour par jour
(demande aléatoire de loi de Poisson, commandes déjà en cours, réapprovisionnement
qui arrive après le délai). Une ligne vaut 1 si le stock tombe à zéro avant la fin
du 7e jour, sinon 0.

Usage : python generate_data.py  -> data/stock_dataset.csv (graine fixe = résultats reproductibles)
"""
from pathlib import Path

import numpy as np
import pandas as pd

SEED = 42
N = 4000
HORIZON = 7

CATEGORIES = {  # catégorie -> (ventes moyennes/jour typiques, facteur par saison)
    "legumes": (14, {"hiver": 0.9, "printemps": 1.0, "ete": 1.2, "automne": 1.0}),
    "fruits": (12, {"hiver": 0.8, "printemps": 1.0, "ete": 1.4, "automne": 1.0}),
    "produits_laitiers": (9, {"hiver": 1.0, "printemps": 1.0, "ete": 1.1, "automne": 1.0}),
    "oeufs": (10, {"hiver": 1.0, "printemps": 1.1, "ete": 1.0, "automne": 1.0}),
    "miel": (3, {"hiver": 1.3, "printemps": 1.0, "ete": 0.8, "automne": 1.1}),
    "huile_olive": (4, {"hiver": 1.2, "printemps": 1.0, "ete": 0.9, "automne": 1.3}),
}
SAISONS = ["hiver", "printemps", "ete", "automne"]


def simulate_rupture(rng, stock, en_cours, demande_jour, delai, qte_reappro):
    """Renvoie 1 si le stock disponible tombe à 0 pendant les HORIZON prochains jours."""
    disponible = stock - en_cours  # les commandes en cours sont déjà réservées
    if disponible <= 0:
        return 1
    for jour in range(1, HORIZON + 1):
        if jour == delai:  # le réapprovisionnement arrive au début du jour `delai`
            disponible += qte_reappro
        disponible -= rng.poisson(demande_jour)
        if disponible <= 0:
            return 1
    return 0


def generate(n=N, seed=SEED):
    rng = np.random.default_rng(seed)
    rows = []
    cats = list(CATEGORIES)
    for i in range(n):
        cat = cats[rng.integers(len(cats))]
        base, saison_f = CATEGORIES[cat]
        saison = SAISONS[rng.integers(4)]
        ventes_moy = max(0.5, rng.normal(base, base * 0.35))           # historique 30 jours
        promotion = int(rng.random() < 0.2)
        delai = int(rng.integers(1, 15))                                # jours
        stock = int(rng.gamma(2.0, ventes_moy * 5))                     # 0 .. ~40 jours de couverture
        en_cours = int(rng.poisson(ventes_moy * 0.6))                   # commandes non expédiées
        qte_reappro = int(ventes_moy * rng.uniform(5, 15))
        # demande réelle des 7 prochains jours : historique x saison x promotion (+ bruit)
        demande_jour = ventes_moy * saison_f[saison] * (1.5 if promotion else 1.0) * rng.uniform(0.85, 1.15)
        cible = simulate_rupture(rng, stock, en_cours, demande_jour, delai, qte_reappro)
        rows.append({
            "produit_id": i + 1, "categorie": cat, "saison": saison,
            "stock_actuel": stock, "ventes_moy_jour": round(ventes_moy, 2),
            "delai_reappro_jours": delai, "commandes_en_cours": en_cours,
            "promotion": promotion, "rupture_7j": cible,
        })
    return pd.DataFrame(rows)


if __name__ == "__main__":
    df = generate()
    out = Path(__file__).parent / "data" / "stock_dataset.csv"
    out.parent.mkdir(exist_ok=True)
    df.to_csv(out, index=False)
    print(f"{len(df)} lignes -> {out}")
    print(df["rupture_7j"].value_counts(normalize=True).rename("répartition").round(3))
