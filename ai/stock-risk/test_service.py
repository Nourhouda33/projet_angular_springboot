"""FD-33 - Tests automatiques du service et de la qualité du modèle (pytest).

Lancement : python -m pytest -q   (dans ai/stock-risk, après train.py)
"""
import json
from pathlib import Path

from service import app

client = app.test_client()
BASE = {"commandes_en_cours": 2, "promotion": 0, "categorie": "legumes", "saison": "hiver"}


def test_produit_a_risque_renvoie_classe_1():
    r = client.post("/predict", json={**BASE, "stock_actuel": 12, "ventes_moy_jour": 6, "delai_reappro_jours": 10})
    assert r.status_code == 200
    assert r.get_json()["classe"] == 1


def test_produit_bien_approvisionne_renvoie_classe_0():
    r = client.post("/predict", json={**BASE, "stock_actuel": 400, "ventes_moy_jour": 3, "delai_reappro_jours": 3})
    assert r.status_code == 200
    assert r.get_json()["classe"] == 0


def test_champ_manquant_renvoie_400():
    r = client.post("/predict", json={**BASE, "ventes_moy_jour": 6, "delai_reappro_jours": 10})
    assert r.status_code == 400
    assert "stock_actuel" in r.get_json()["erreur"]


def test_valeur_negative_refusee():
    r = client.post("/predict", json={**BASE, "stock_actuel": -5, "ventes_moy_jour": 6, "delai_reappro_jours": 10})
    assert r.status_code == 400


def test_modele_meilleur_que_la_regle_seuil():
    m = json.loads((Path(__file__).parent / "reports" / "metrics.json").read_text(encoding="utf-8"))
    assert m["modele_random_forest"]["f1_rupture"] > m["regle_seuil_couverture_7j"]["f1_rupture"]
    assert m["modele_random_forest"]["rappel_rupture"] >= 0.85
