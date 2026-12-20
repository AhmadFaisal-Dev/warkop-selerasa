from __future__ import annotations
from pathlib import Path
from typing import Any
import pandas as pd

from .schemas import MenuInput


class CatalogValidationError(ValueError):
    pass


def _as_bool(value: Any) -> bool:
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in {"true", "1", "yes", "y"}


def load_snapshot(path: Path) -> list[MenuInput]:
    if not path.exists():
        raise FileNotFoundError(f"Snapshot katalog tidak ditemukan: {path}")
    frame = pd.read_csv(path).fillna("")
    required = {"menu_id", "name", "category", "price_idr"}
    missing = required - set(frame.columns)
    if missing:
        raise CatalogValidationError(f"Kolom katalog wajib tidak ada: {', '.join(sorted(missing))}")

    menus: list[MenuInput] = []
    for row in frame.to_dict(orient="records"):
        flavors = [x.strip() for x in str(row.get("flavor_profile", "")).split("|") if x.strip()]
        menu = MenuInput(
            menu_id=str(row["menu_id"]),
            nama_menu=str(row["name"]),
            kategori=str(row["category"]),
            harga_idr=int(float(row["price_idr"])),
            deskripsi=str(row.get("description", "")),
            image_url=str(row.get("image_url", "")),
            is_active=_as_bool(row.get("is_active", False)),
            is_available=_as_bool(row.get("is_available", False)),
            is_favorite=_as_bool(row.get("is_favorite", False)),
            suhu=str(row.get("temperature_profile", "")).strip() or None,
            kemanisan=str(row.get("sweetness_level", "")).strip() or None,
            profil_rasa=flavors,
            data_status=str(row.get("data_status", "DUMMY_SEMENTARA")),
            attribute_source=str(row.get("attribute_source", "ASSUMED_FOR_TESTING")),
        )
        menus.append(menu)
    validate_catalog(menus)
    return menus


def validate_catalog(catalog: list[MenuInput]) -> None:
    if not catalog:
        raise CatalogValidationError("Katalog kosong.")
    ids = [item.menu_id for item in catalog]
    if len(ids) != len(set(ids)):
        raise CatalogValidationError("menu_id pada katalog harus unik.")
    for item in catalog:
        if item.harga_idr < 0:
            raise CatalogValidationError(f"Harga tidak valid untuk menu_id {item.menu_id}.")


def validate_llm_explanations(
    raw_items: list[dict[str, Any]],
    candidates: list[dict[str, Any]],
) -> tuple[dict[str, str], list[str]]:
    """Accept explanations only for exact candidate IDs, names, and prices.

    The LLM never supplies authoritative menu data. Invalid/unknown items are
    ignored; API response fields are rebuilt from the catalogue/ranker output.
    """
    allowed = {str(x["menu_id"]): x for x in candidates}
    reasons: dict[str, str] = {}
    warnings: list[str] = []
    for raw in raw_items:
        menu_id = str(raw.get("menu_id", ""))
        candidate = allowed.get(menu_id)
        if candidate is None:
            warnings.append("LLM_UNKNOWN_MENU_REJECTED")
            continue
        if str(raw.get("nama_menu", "")).strip() != str(candidate["nama_menu"]).strip():
            warnings.append("LLM_MENU_NAME_MISMATCH_REJECTED")
            continue
        try:
            returned_price = int(raw.get("harga_idr"))
        except (TypeError, ValueError):
            warnings.append("LLM_MENU_PRICE_INVALID_REJECTED")
            continue
        if returned_price != int(candidate["harga_idr"]):
            warnings.append("LLM_MENU_PRICE_MISMATCH_REJECTED")
            continue
        reason = " ".join(str(raw.get("alasan_singkat", "")).split())
        if not reason or len(reason) > 200:
            warnings.append("LLM_REASON_INVALID_REJECTED")
            continue
        reasons[menu_id] = reason
    return reasons, sorted(set(warnings))


def validate_assistant_message(value: Any) -> str | None:
    if not isinstance(value, str):
        return None
    cleaned = " ".join(value.split())
    if not cleaned or len(cleaned) > 300:
        return None
    return cleaned
