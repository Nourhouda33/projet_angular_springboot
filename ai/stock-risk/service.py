"""FD-33 - Petit service HTTP de prédiction du risque de rupture à 7 jours.

Lancement :  python service.py            (http://localhost:5001)
Exemple   :  curl -X POST http://localhost:5001/predict -H "Content-Type: application/json" \
               -d '{"stock_actuel":12,"ventes_moy_jour":6,"delai_reappro_jours":10,"commandes_en_cours":2,
                    "promotion":0,"categorie":"legumes","saison":"hiver"}'
"""
from pathlib import Path

import joblib
import pandas as pd
from flask import Flask, jsonify, request

from train import add_features, CAT

HERE = Path(__file__).parent
MODEL = joblib.load(HERE / "model" / "stock_risk_model.joblib")
NUMERIC = ["stock_actuel", "ventes_moy_jour", "delai_reappro_jours", "commandes_en_cours"]
CATEGORIES = {"legumes", "fruits", "produits_laitiers", "oeufs", "miel", "huile_olive"}
SAISONS = {"hiver", "printemps", "ete", "automne"}

app = Flask(__name__)


def validate(body):
    if not isinstance(body, dict):
        return "Le corps de la requête doit être un objet JSON."
    for f in NUMERIC:
        if f not in body:
            return f"Champ obligatoire manquant : {f}"
        if not isinstance(body[f], (int, float)) or body[f] < 0:
            return f"Le champ {f} doit être un nombre positif."
    if body["ventes_moy_jour"] == 0:
        return "ventes_moy_jour doit être strictement positif."
    if body.get("promotion", 0) not in (0, 1):
        return "promotion doit valoir 0 ou 1."
    if body.get("categorie", "legumes") not in CATEGORIES:
        return f"categorie inconnue (attendu : {sorted(CATEGORIES)})."
    if body.get("saison", "hiver") not in SAISONS:
        return f"saison inconnue (attendu : {sorted(SAISONS)})."
    return None


@app.get("/health")
def health():
    return {"status": "ok", "modele": "random_forest_rupture_7j"}


@app.post("/predict")
def predict():
    body = request.get_json(silent=True)
    err = validate(body)
    if err:
        return jsonify({"erreur": err}), 400
    row = {f: body[f] for f in NUMERIC}
    row.update(promotion=int(body.get("promotion", 0)),
               categorie=body.get("categorie", "legumes"),
               saison=body.get("saison", "hiver"))
    x = add_features(pd.DataFrame([row]))
    proba = float(MODEL.predict_proba(x)[0][1])
    couverture = float(x["jours_couverture"].iat[0])
    return jsonify({
        "classe": int(proba >= 0.5),
        "libelle": "Risque de rupture" if proba >= 0.5 else "Pas de risque de rupture",
        "probabilite_rupture": round(proba, 3),
        "jours_couverture": round(couverture, 1),
        "regle_seuil_7j": int(couverture < 7),
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)
