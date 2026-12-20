"""Generate transparent synthetic preference and transaction datasets.

The input catalog is a replaceable CSV. Current rows are copied from the
public Warkop Selerasa repository's provisional/mock menu seed and must not be
presented as UMKM-confirmed menu facts.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[1]
DEFAULT_CATALOG = BASE_DIR / "data" / "menu_catalog_dummy.csv"
DEFAULT_OUTPUT = BASE_DIR / "data" / "generated"
RANDOM_SEED = 42
DATASET_VERSION = "phase1-v1"
REQUIRED_COLUMNS = {
    "menu_id", "name", "category", "price_idr", "description", "is_active",
    "is_available", "is_favorite", "temperature_profile", "sweetness_level",
    "flavor_profile", "data_status", "attribute_source",
}


def as_bool(value: Any) -> bool:
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in {"true", "1", "yes", "y"}


def load_catalog(path: Path) -> pd.DataFrame:
    if not path.exists():
        raise FileNotFoundError(f"File katalog tidak ditemukan: {path}")
    catalog = pd.read_csv(path, dtype={"menu_id": "string"}).fillna("")
    missing = REQUIRED_COLUMNS - set(catalog.columns)
    if missing:
        raise ValueError(f"Kolom katalog wajib belum ada: {sorted(missing)}")
    if catalog["menu_id"].duplicated().any():
        raise ValueError("menu_id harus unik.")
    catalog["price_idr"] = pd.to_numeric(catalog["price_idr"], errors="raise").astype(int)
    if (catalog["price_idr"] < 0).any():
        raise ValueError("price_idr tidak boleh negatif.")
    catalog["is_active"] = catalog["is_active"].map(as_bool)
    catalog["is_available"] = catalog["is_available"].map(as_bool)
    catalog["is_favorite"] = catalog["is_favorite"].map(as_bool)
    catalog["flavors"] = catalog["flavor_profile"].map(
        lambda value: [part.strip() for part in str(value).split("|") if part.strip()]
    )
    if catalog.empty:
        raise ValueError("Katalog tidak boleh kosong.")
    return catalog


def sample_budget(rng: np.random.Generator, target_price: int) -> int:
    """Sample a budget tier that can contain the chosen target menu."""
    if target_price < 15_000:
        tier = rng.choice([0, 1, 2], p=[0.35, 0.50, 0.15])
    elif target_price <= 25_000:
        tier = rng.choice([1, 2], p=[0.70, 0.30])
    else:
        tier = 2

    if tier == 0:
        return int(rng.integers(max(target_price, 10_000), 15_000))
    if tier == 1:
        return int(rng.integers(max(target_price, 15_000), 25_001))
    return int(rng.integers(max(target_price, 25_001), 35_001))


def build_preference_text(
    category: str, temperature: str, sweetness: str, budget: int, flavors: list[str], rng: np.random.Generator
) -> str:
    phrases: list[str] = []
    if category:
        phrases.append(f"kategori {category.lower()}")
    if temperature:
        phrases.append(f"disajikan {temperature.lower()}")
    if sweetness:
        phrases.append(f"kemanisan {sweetness.lower()}")
    phrases.append(f"budget maksimal Rp{budget:,}".replace(",", "."))
    if flavors:
        phrases.append(f"rasa {rng.choice(flavors)}")
    starters = ["Saya ingin menu", "Tolong rekomendasikan", "Lagi ingin", "Carikan saya"]
    return f"{rng.choice(starters)} " + ", ".join(phrases) + "."


def relevant_menu_ids(
    catalog: pd.DataFrame,
    category: str,
    temperature: str,
    sweetness: str,
    budget: int,
    target_id: str,
    preferred_flavors: list[str],
) -> list[str]:
    available = catalog[catalog["is_active"] & catalog["is_available"]].copy()
    mask = available["price_idr"] <= budget
    if category:
        mask &= available["category"] == category
    if temperature:
        mask &= available["temperature_profile"] == temperature
    if sweetness:
        mask &= available["sweetness_level"] == sweetness
    eligible = available[mask]

    # The simulator's synthetic relevance labels are based on explicit
    # constraints plus at least one shared flavor attribute where possible.
    selected: list[str] = []
    for _, row in eligible.iterrows():
        overlap = set(row["flavors"]) & set(preferred_flavors)
        if row["menu_id"] == target_id or overlap:
            selected.append(str(row["menu_id"]))
    if target_id not in selected:
        selected.insert(0, target_id)
    return selected


def generate_preferences(catalog: pd.DataFrame, count: int, rng: np.random.Generator, seed: int) -> pd.DataFrame:
    eligible = catalog[catalog["is_active"] & catalog["is_available"]].reset_index(drop=True)
    if eligible.empty:
        raise ValueError("Tidak ada menu aktif dan tersedia untuk membentuk preferensi sintetis.")

    weights = np.array([1.25 if is_favorite else 1.0 for is_favorite in eligible["is_favorite"]], dtype=float)
    weights /= weights.sum()
    rows: list[dict[str, Any]] = []
    persona_count = 120

    for index in range(count):
        target_idx = int(rng.choice(len(eligible), p=weights))
        target = eligible.iloc[target_idx]
        budget = sample_budget(rng, int(target["price_idr"]))

        category = str(target["category"]) if rng.random() < 0.78 else ""
        temperature = str(target["temperature_profile"]) if rng.random() < 0.72 else ""
        sweetness_value = str(target["sweetness_level"])
        sweetness = sweetness_value if sweetness_value != "Tidak_Berlaku" and rng.random() < 0.68 else ""

        flavors = list(target["flavors"])
        if flavors and rng.random() < 0.22:
            flavors = flavors[:1]
        preferred_flavors = flavors[:2]
        relevant = relevant_menu_ids(
            catalog, category, temperature, sweetness, budget,
            str(target["menu_id"]), preferred_flavors,
        )
        query = build_preference_text(category, temperature, sweetness, budget, preferred_flavors, rng)
        rows.append({
            "preference_id": f"pref-{index + 1:05d}",
            "synthetic_persona_id": f"persona-{(index % persona_count) + 1:04d}",
            "query_text": query,
            "kategori": category,
            "suhu": temperature,
            "kemanisan": sweetness,
            "max_harga": budget,
            "price_tier": "LT_15000" if budget < 15_000 else "15000_25000" if budget <= 25_000 else "GT_25000",
            "preferred_flavors_json": json.dumps(preferred_flavors, ensure_ascii=False),
            "target_menu_id": str(target["menu_id"]),
            "relevant_menu_ids_json": json.dumps(relevant, ensure_ascii=False),
            "data_status": "SYNTHETIC",
            "label_source": "SIMULATED_PREFERENCE_RULES",
            "dataset_version": DATASET_VERSION,
            "random_seed": seed,
        })
    return pd.DataFrame(rows)


def generate_transactions(
    catalog: pd.DataFrame, order_count: int, rng: np.random.Generator, seed: int
) -> pd.DataFrame:
    eligible = catalog[catalog["is_active"] & catalog["is_available"]].reset_index(drop=True)
    if eligible.empty:
        raise ValueError("Tidak ada menu aktif dan tersedia untuk membentuk transaksi sintetis.")

    # Controlled sampling prior: menu marked is_favorite in the current
    # repository seed receives a small synthetic popularity multiplier.
    weights = np.array([1.35 if is_favorite else 1.0 for is_favorite in eligible["is_favorite"]], dtype=float)
    weights /= weights.sum()
    persona_count = 120
    start = pd.Timestamp("2026-10-01T08:00:00")
    rows: list[dict[str, Any]] = []

    for order_idx in range(order_count):
        order_id = f"syn-order-{order_idx + 1:05d}"
        persona_id = f"persona-{int(rng.integers(1, persona_count + 1)):04d}"
        item_count = int(rng.choice([1, 2, 3], p=[0.62, 0.30, 0.08]))
        picked_indices = rng.choice(len(eligible), size=min(item_count, len(eligible)), replace=False, p=weights)
        order_lines: list[tuple[pd.Series, int]] = []
        for menu_idx in picked_indices:
            menu = eligible.iloc[int(menu_idx)]
            quantity = int(rng.choice([1, 2], p=[0.86, 0.14]))
            order_lines.append((menu, quantity))

        order_total = int(sum(int(menu["price_idr"]) * qty for menu, qty in order_lines))
        payment_method = str(rng.choice(["Cash", "QRIS"], p=[0.65, 0.35]))
        timestamp = start + pd.to_timedelta(int(rng.integers(0, 90 * 24 * 60)), unit="m")

        for item_idx, (menu, quantity) in enumerate(order_lines, start=1):
            unit_price = int(menu["price_idr"])
            rows.append({
                "transaction_id": order_id,
                "synthetic_persona_id": persona_id,
                "item_number": item_idx,
                "menu_id": str(menu["menu_id"]),
                "quantity": quantity,
                "unit_price_idr": unit_price,
                "line_total_idr": unit_price * quantity,
                "order_total_idr": order_total,
                "payment_method": payment_method,
                "created_at": timestamp.isoformat(),
                "data_status": "SYNTHETIC",
                "sampling_rule": "ACTIVE_AVAILABLE_MENU_WITH_FAVORITE_PRIOR",
                "dataset_version": DATASET_VERSION,
                "random_seed": seed,
            })
    return pd.DataFrame(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generator data sintetis Warkop Selerasa (seed=42).")
    parser.add_argument("--catalog", type=Path, default=DEFAULT_CATALOG, help="CSV katalog input yang dapat diganti.")
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT, help="Folder output CSV.")
    parser.add_argument("--preferences", type=int, default=600, help="Jumlah baris preferensi sintetis.")
    parser.add_argument("--orders", type=int, default=900, help="Jumlah order sintetis (sebelum dipecah per item).")
    parser.add_argument("--seed", type=int, default=RANDOM_SEED, help="Seed generator untuk reproducibility.")
    args = parser.parse_args()

    if args.preferences <= 0 or args.orders <= 0:
        raise ValueError("Jumlah preferensi dan order harus lebih besar dari 0.")

    rng = np.random.default_rng(args.seed)
    catalog = load_catalog(args.catalog)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    preferences = generate_preferences(catalog, args.preferences, rng, args.seed)
    transactions = generate_transactions(catalog, args.orders, rng, args.seed)

    preferences_path = args.output_dir / "synthetic_preferences.csv"
    transactions_path = args.output_dir / "synthetic_transactions.csv"
    preferences.to_csv(preferences_path, index=False, encoding="utf-8")
    transactions.to_csv(transactions_path, index=False, encoding="utf-8")

    print("Synthetic data berhasil dibuat.")
    print(f"Seed               : {args.seed}")
    print(f"Dataset version    : {DATASET_VERSION}")
    print(f"Catalog rows       : {len(catalog)}")
    print(f"Preference rows    : {len(preferences)} -> {preferences_path}")
    print(f"Transaction lines  : {len(transactions)} ({args.orders} orders) -> {transactions_path}")
    print("PENTING: semua baris output berlabel SYNTHETIC dan bukan transaksi/pelanggan riil.")


if __name__ == "__main__":
    main()
