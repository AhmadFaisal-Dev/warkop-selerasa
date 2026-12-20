"""Shared utilities for Warkop Selerasa Phase 2 experiments.

All labels and interactions consumed here are synthetic. This module is for
controlled offline evaluation, not a claim about real customer behaviour.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def find_project_root(start: Path | None = None) -> Path:
    """Find ai-service root from VS Code, Jupyter, or a Colab working directory."""
    start = (start or Path.cwd()).resolve()
    candidates = [start, *start.parents]
    for candidate in candidates:
        if (candidate / "data" / "menu_catalog_dummy.csv").exists():
            return candidate
        nested = candidate / "ai-service"
        if (nested / "data" / "menu_catalog_dummy.csv").exists():
            return nested
    raise FileNotFoundError(
        "Folder ai-service tidak ditemukan. Jalankan notebook dari root ai-service "
        "atau ekstrak ZIP proyek dan ubah working directory ke folder ai-service."
    )


def parse_json_list(value: Any) -> list[str]:
    if isinstance(value, list):
        return [str(x) for x in value]
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return []
    try:
        parsed = json.loads(str(value))
        return [str(x) for x in parsed] if isinstance(parsed, list) else []
    except (json.JSONDecodeError, TypeError):
        return []


def as_bool(series: pd.Series) -> pd.Series:
    if series.dtype == bool:
        return series
    return series.astype(str).str.strip().str.lower().isin({"true", "1", "yes", "y"})


def load_phase2_data(root: Path) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    catalog_path = root / "data" / "menu_catalog_dummy.csv"
    pref_path = root / "data" / "generated" / "synthetic_preferences.csv"
    tx_path = root / "data" / "generated" / "synthetic_transactions.csv"
    for path in (catalog_path, pref_path, tx_path):
        if not path.exists():
            raise FileNotFoundError(f"Dataset tidak ditemukan: {path}")

    catalog = pd.read_csv(catalog_path, dtype={"menu_id": "string"}).fillna("")
    preferences = pd.read_csv(pref_path, dtype={"target_menu_id": "string"}).fillna("")
    transactions = pd.read_csv(tx_path, dtype={"menu_id": "string"}).fillna("")

    for col in ("is_active", "is_available", "is_favorite"):
        catalog[col] = as_bool(catalog[col])
    catalog["price_idr"] = pd.to_numeric(catalog["price_idr"], errors="raise").astype(int)
    preferences["max_harga"] = pd.to_numeric(preferences["max_harga"], errors="coerce")
    transactions["quantity"] = pd.to_numeric(transactions["quantity"], errors="raise").astype(int)
    preferences["relevant_menu_ids"] = preferences["relevant_menu_ids_json"].map(parse_json_list)
    preferences["preferred_flavors"] = preferences["preferred_flavors_json"].map(parse_json_list)
    catalog["flavors"] = catalog["flavor_profile"].map(
        lambda x: [part.strip() for part in str(x).split("|") if part.strip()]
    )
    return catalog, preferences, transactions


def validate_phase2_data(catalog: pd.DataFrame, preferences: pd.DataFrame, transactions: pd.DataFrame) -> dict[str, Any]:
    catalog_ids = set(catalog["menu_id"].astype(str))
    relevant_ids = {item for values in preferences["relevant_menu_ids"] for item in values}
    transaction_ids = set(transactions["menu_id"].astype(str))
    checks = {
        "menu_id unik": bool(catalog["menu_id"].is_unique),
        "harga tidak negatif": bool((catalog["price_idr"] >= 0).all()),
        "label relevansi cocok katalog": relevant_ids.issubset(catalog_ids),
        "menu transaksi cocok katalog": transaction_ids.issubset(catalog_ids),
        "preferensi berlabel SYNTHETIC": bool((preferences["data_status"] == "SYNTHETIC").all()),
        "transaksi berlabel SYNTHETIC": bool((transactions["data_status"] == "SYNTHETIC").all()),
    }
    return checks


def catalog_documents(catalog: pd.DataFrame) -> list[str]:
    columns = ["name", "category", "description", "flavor_profile", "temperature_profile", "sweetness_level"]
    return catalog[columns].astype(str).agg(" ".join, axis=1).tolist()


def build_content_index(catalog: pd.DataFrame) -> tuple[TfidfVectorizer, Any]:
    stop_words = [
        "saya", "ingin", "mau", "tolong", "rekomendasikan", "carikan", "lagi",
        "menu", "kategori", "disajikan", "maksimal", "budget", "harga", "rp",
        "yang", "dan", "dengan", "untuk", "di", "ke", "dari", "tidak", "terlalu",
        "dong", "minuman", "makanan", "rasa", "sedang", "rendah", "tinggi"
    ]
    vectorizer = TfidfVectorizer(
        lowercase=True,
        strip_accents="unicode",
        ngram_range=(1, 2),
        min_df=1,
        sublinear_tf=True,
        stop_words=stop_words,
        token_pattern=r"(?u)\b\w+\b",
    )
    matrix = vectorizer.fit_transform(catalog_documents(catalog))
    return vectorizer, matrix


def get_behavior_scores(catalog: pd.DataFrame, transactions: pd.DataFrame) -> dict[str, float]:
    """Synthetic global order-frequency prior; not user-personalized CF."""
    order_frequency = transactions.groupby("menu_id")["transaction_id"].nunique()
    counts = catalog["menu_id"].astype(str).map(order_frequency).fillna(0).astype(float)
    values = np.log1p(counts.to_numpy())
    if len(values) == 0 or float(values.max() - values.min()) == 0:
        normalized = np.zeros(len(values), dtype=float)
    else:
        normalized = (values - values.min()) / (values.max() - values.min())
    return dict(zip(catalog["menu_id"].astype(str), normalized.tolist()))


def _preference_value(preference: dict[str, Any] | pd.Series, key: str) -> str:
    value = preference.get(key, "")
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return ""
    return str(value).strip()


def eligible_catalog(catalog: pd.DataFrame, preference: dict[str, Any] | pd.Series) -> pd.DataFrame:
    """Apply hard constraints; empty/unspecified filters are not constraints."""
    candidates = catalog[catalog["is_active"] & catalog["is_available"]].copy()
    budget = preference.get("max_harga", None)
    if budget is not None and not pd.isna(budget) and str(budget).strip() != "":
        candidates = candidates[candidates["price_idr"] <= float(budget)]
    for pref_key, menu_key in (("kategori", "category"), ("suhu", "temperature_profile"), ("kemanisan", "sweetness_level")):
        wanted = _preference_value(preference, pref_key)
        if wanted and wanted.lower() not in {"nan", "none", "tidak ditentukan"}:
            candidates = candidates[candidates[menu_key].astype(str).str.lower() == wanted.lower()]
    return candidates


def _flavor_jaccard(menu_flavors: list[str], preferred_flavors: list[str]) -> float:
    left, right = set(menu_flavors), set(preferred_flavors)
    if not left or not right:
        return 0.0
    return len(left & right) / len(left | right)


def rank_recommendations(
    catalog: pd.DataFrame,
    preference: dict[str, Any] | pd.Series,
    vectorizer: TfidfVectorizer,
    content_matrix: Any,
    behavior_scores: dict[str, float],
    model: str = "content",
    top_k: int = 3,
) -> pd.DataFrame:
    """Rank eligible catalog items using baseline or hybrid scoring.

    model='content': 0.65 TF-IDF cosine + 0.35 flavor Jaccard.
    model='hybrid': 0.80 content score + 0.20 synthetic global order frequency.
    """
    if model not in {"content", "hybrid"}:
        raise ValueError("model harus 'content' atau 'hybrid'.")
    candidates = eligible_catalog(catalog, preference)
    if candidates.empty:
        return pd.DataFrame(columns=["menu_id", "name", "category", "price_idr", "score", "content_score", "behavior_score"])

    query = _preference_value(preference, "query_text")
    preferred_flavors = preference.get("preferred_flavors", [])
    if isinstance(preferred_flavors, str):
        preferred_flavors = parse_json_list(preferred_flavors)
    query_vector = vectorizer.transform([query])
    content_sim = cosine_similarity(query_vector, content_matrix).ravel()
    catalog_positions = {str(mid): idx for idx, mid in enumerate(catalog["menu_id"].astype(str))}

    rows = []
    for _, row in candidates.iterrows():
        menu_id = str(row["menu_id"])
        text_score = float(content_sim[catalog_positions[menu_id]])
        flavor_score = _flavor_jaccard(row["flavors"], list(preferred_flavors))
        content_score = 0.65 * text_score + 0.35 * flavor_score
        behavior_score = float(behavior_scores.get(menu_id, 0.0))
        final_score = content_score if model == "content" else 0.80 * content_score + 0.20 * behavior_score
        rows.append({
            "menu_id": menu_id,
            "name": row["name"],
            "category": row["category"],
            "price_idr": int(row["price_idr"]),
            "score": final_score,
            "content_score": content_score,
            "behavior_score": behavior_score,
        })
    ranked = pd.DataFrame(rows).sort_values(
        ["score", "content_score", "name"], ascending=[False, False, True], kind="mergesort"
    )
    return ranked.head(top_k).reset_index(drop=True)


def precision_at_k(recommended: list[str], relevant: list[str], k: int = 3) -> float:
    if k <= 0:
        raise ValueError("k harus lebih dari 0")
    return len(set(recommended[:k]) & set(relevant)) / k


def recall_at_k(recommended: list[str], relevant: list[str], k: int = 3) -> float:
    if not relevant:
        return 0.0
    return len(set(recommended[:k]) & set(relevant)) / len(set(relevant))


def hit_rate_at_k(recommended: list[str], relevant: list[str], k: int = 3) -> float:
    return float(bool(set(recommended[:k]) & set(relevant)))


def evaluate_models(
    catalog: pd.DataFrame,
    test_preferences: pd.DataFrame,
    vectorizer: TfidfVectorizer,
    content_matrix: Any,
    behavior_scores: dict[str, float],
    k: int = 3,
) -> tuple[pd.DataFrame, pd.DataFrame]:
    metric_rows, prediction_rows = [], []
    for _, pref in test_preferences.iterrows():
        relevant = pref["relevant_menu_ids"]
        for model_name in ("content", "hybrid"):
            recs = rank_recommendations(
                catalog, pref, vectorizer, content_matrix, behavior_scores, model=model_name, top_k=k
            )
            recommended = recs["menu_id"].astype(str).tolist()
            metric_rows.append({
                "preference_id": pref["preference_id"],
                "synthetic_persona_id": pref["synthetic_persona_id"],
                "model": model_name,
                f"precision_at_{k}": precision_at_k(recommended, relevant, k),
                f"recall_at_{k}": recall_at_k(recommended, relevant, k),
                f"hit_rate_at_{k}": hit_rate_at_k(recommended, relevant, k),
                "candidate_count": len(eligible_catalog(catalog, pref)),
                "recommendation_count": len(recommended),
            })
            prediction_rows.append({
                "preference_id": pref["preference_id"],
                "model": model_name,
                "query_text": pref["query_text"],
                "relevant_menu_ids": json.dumps(relevant, ensure_ascii=False),
                "recommended_menu_ids": json.dumps(recommended, ensure_ascii=False),
                "recommended_names": " | ".join(recs["name"].astype(str).tolist()),
                "scores": json.dumps([round(float(x), 6) for x in recs["score"].tolist()]),
            })
    return pd.DataFrame(metric_rows), pd.DataFrame(prediction_rows)


def jaccard_at_k(left: list[str], right: list[str], k: int = 3) -> float:
    a, b = set(left[:k]), set(right[:k])
    if not a and not b:
        return 1.0
    return len(a & b) / len(a | b)
