"""FD-33 - Entraînement et validation du modèle "risque de rupture à 7 jours".

Protocole (exigé par le sujet) :
  1. séparation entraînement / test stratifiée 75 % / 25 % (graine fixe) ;
  2. matrice de confusion, précision, rappel et F1 de la classe 1 « rupture » ;
  3. analyse des faux positifs et faux négatifs ;
  4. comparaison avec une règle simple à seuil : jours de couverture < 7 -> rupture ;
  5. sauvegarde du modèle pour le service (service.py).

Usage : python train.py   (après generate_data.py)
"""
import json
from pathlib import Path

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import confusion_matrix, f1_score, precision_score, recall_score, accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

HERE = Path(__file__).parent
SEED = 42
NUM = ["stock_actuel", "ventes_moy_jour", "delai_reappro_jours", "commandes_en_cours", "promotion", "jours_couverture"]
CAT = ["categorie", "saison"]
TARGET = "rupture_7j"


def add_features(df):
    df = df.copy()
    df["jours_couverture"] = (df["stock_actuel"] - df["commandes_en_cours"]) / df["ventes_moy_jour"].clip(lower=0.1)
    return df


def rule_threshold(df, seuil=7):
    """Règle de référence : rupture si le stock libre couvre moins de `seuil` jours de ventes moyennes."""
    return (add_features(df)["jours_couverture"] < seuil).astype(int)


def build_model():
    pre = ColumnTransformer([
        ("num", "passthrough", NUM),
        ("cat", OneHotEncoder(handle_unknown="ignore"), CAT),
    ])
    clf = RandomForestClassifier(n_estimators=300, min_samples_leaf=3, class_weight="balanced", random_state=SEED, n_jobs=-1)
    return Pipeline([("pre", pre), ("clf", clf)])


def scores(y, p):
    tn, fp, fn, tp = confusion_matrix(y, p, labels=[0, 1]).ravel()
    return {
        "precision_rupture": round(precision_score(y, p), 3),
        "rappel_rupture": round(recall_score(y, p), 3),
        "f1_rupture": round(f1_score(y, p), 3),
        "exactitude": round(accuracy_score(y, p), 3),
        "matrice_confusion": {"VN": int(tn), "FP": int(fp), "FN": int(fn), "VP": int(tp)},
    }


def plot_cm(cm, title, path):
    fig, ax = plt.subplots(figsize=(3.6, 3.2), dpi=150)
    m = [[cm["VN"], cm["FP"]], [cm["FN"], cm["VP"]]]
    ax.imshow(m, cmap="Greens")
    for i in range(2):
        for j in range(2):
            ax.text(j, i, m[i][j], ha="center", va="center", fontsize=14, color="#0B1B45", fontweight="bold")
    ax.set_xticks([0, 1], ["Prédit 0", "Prédit 1"])
    ax.set_yticks([0, 1], ["Réel 0", "Réel 1"])
    ax.set_title(title, fontsize=10, color="#0B1B45")
    fig.tight_layout()
    fig.savefig(path)
    plt.close(fig)


def error_analysis(test, pred):
    t = add_features(test).assign(pred=pred)
    fp = t[(t.pred == 1) & (t[TARGET] == 0)]
    fn = t[(t.pred == 0) & (t[TARGET] == 1)]

    def profil(d):
        if d.empty:
            return {}
        return {
            "nombre": int(len(d)),
            "jours_couverture_median": round(float(d["jours_couverture"].median()), 1),
            "part_promotion": round(float(d["promotion"].mean()), 2),
            "delai_reappro_median": float(d["delai_reappro_jours"].median()),
            "categorie_la_plus_frequente": d["categorie"].mode().iat[0],
        }
    return {"faux_positifs": profil(fp), "faux_negatifs": profil(fn)}


def main():
    df = pd.read_csv(HERE / "data" / "stock_dataset.csv")
    train, test = train_test_split(df, test_size=0.25, stratify=df[TARGET], random_state=SEED)

    model = build_model()
    model.fit(add_features(train), train[TARGET])
    pred_model = model.predict(add_features(test))
    pred_rule = rule_threshold(test).values

    res = {
        "donnees": {
            "lignes": int(len(df)), "entrainement": int(len(train)), "test": int(len(test)),
            "part_rupture_totale": round(float(df[TARGET].mean()), 3),
            "part_rupture_test": round(float(test[TARGET].mean()), 3),
        },
        "modele_random_forest": scores(test[TARGET], pred_model),
        "regle_seuil_couverture_7j": scores(test[TARGET], pred_rule),
        "analyse_erreurs_modele": error_analysis(test, pred_model),
        "analyse_erreurs_regle": error_analysis(test, pred_rule),
    }
    importances = model.named_steps["clf"].feature_importances_
    names = model.named_steps["pre"].get_feature_names_out()
    res["variables_les_plus_importantes"] = [
        {"variable": n.split("__")[-1], "importance": round(float(v), 3)}
        for n, v in sorted(zip(names, importances), key=lambda x: -x[1])[:6]
    ]

    rep = HERE / "reports"
    rep.mkdir(exist_ok=True)
    (rep / "metrics.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    plot_cm(res["modele_random_forest"]["matrice_confusion"], "Modèle (jeu de test)", rep / "confusion_modele.png")
    plot_cm(res["regle_seuil_couverture_7j"]["matrice_confusion"], "Règle seuil 7 jours", rep / "confusion_regle.png")
    (HERE / "model").mkdir(exist_ok=True)
    joblib.dump(model, HERE / "model" / "stock_risk_model.joblib")
    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
