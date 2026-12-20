from __future__ import annotations
import re
from typing import Any
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .schemas import MenuInput

STOP_WORDS = [
    "saya", "ingin", "mau", "tolong", "rekomendasikan", "carikan", "lagi",
    "menu", "kategori", "disajikan", "maksimal", "budget", "harga", "rp",
    "yang", "dan", "dengan", "untuk", "di", "ke", "dari", "tidak", "terlalu",
    "dong", "minuman", "makanan", "rasa", "sedang", "rendah", "tinggi",
]


def deterministic_extract(query_text: str | None, allowed_flavors: set[str] | None = None) -> dict[str, Any]:
    """Small, deterministic Indonesian preference parser used only as fallback."""
    text = (query_text or "").lower()
    result: dict[str, Any] = {
        "kategori": None,
        "suhu": None,
        "kemanisan": None,
        "max_harga": None,
        "preferred_flavors": [],
    }

    if "non-kopi" in text or "non kopi" in text or "tanpa kopi" in text:
        result["kategori"] = "Non-Kopi"
    elif re.search(r"\bkopi\b|espresso|americano", text):
        result["kategori"] = "Kopi"
    elif re.search(r"\bsnack\b|camilan|gorengan", text):
        result["kategori"] = "Snack"
    elif re.search(r"\bmakanan\b|nasi goreng|indomie|mie goreng", text):
        result["kategori"] = "Makanan"

    if any(word in text for word in ("dingin", "es ", "ice", "segar", "iced")):
        result["suhu"] = "Dingin"
    elif "panas" in text or "hot " in text:
        result["suhu"] = "Panas"
    elif "hangat" in text:
        result["suhu"] = "Hangat"

    if any(word in text for word in ("tidak terlalu manis", "kurang manis", "tidak manis", "rendah gula", "less sweet", "tidak terlalu manis")):
        result["kemanisan"] = "Rendah"
    elif "sedang" in text or "manis sedang" in text:
        result["kemanisan"] = "Sedang"
    elif "sangat manis" in text or "manis sekali" in text or "tinggi" in text and "manis" in text:
        result["kemanisan"] = "Tinggi"

    # Accept common Indonesian Rupiah formats: Rp20.000, 20.000, 20k, 20 ribu.
    budget_context = re.search(r"(di bawah|dibawah|kurang dari|maksimal|max(?:imum)?|budget|di atas|diatas|harga)\D{0,20}$", text)
    matches = list(re.finditer(r"(?:rp\s*)?(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(k|rb|ribu)?", text))
    if matches and (budget_context or any(token in text for token in ("rp", "ribu", "budget", "maksimal", "di bawah", "dibawah", "kurang dari", "harga"))):
        match = matches[-1]
        raw = match.group(1).replace(".", "").replace(",", "")
        amount = int(raw)
        suffix = (match.group(2) or "").lower()
        if suffix in {"k", "rb", "ribu"}:
            amount *= 1000
        result["max_harga"] = amount

    flavors = allowed_flavors or set()
    result["preferred_flavors"] = sorted({flavor for flavor in flavors if flavor.lower() in text})
    return result


def _jaccard(left: list[str], right: list[str]) -> float:
    a, b = {x.lower() for x in left}, {x.lower() for x in right}
    if not a or not b:
        return 0.0
    return len(a & b) / len(a | b)


def _menu_document(menu: MenuInput) -> str:
    flavor_text = " ".join(menu.profil_rasa or [])
    return " ".join([
        menu.nama_menu, menu.kategori, menu.deskripsi, flavor_text,
        menu.suhu or "", menu.kemanisan or "",
    ])


def build_deterministic_reason(menu: MenuInput, prefs: dict[str, Any]) -> str:
    parts: list[str] = []
    if prefs.get("kategori") and menu.kategori == prefs["kategori"]:
        parts.append(f"Kategori {menu.kategori} sesuai pilihanmu")
    if prefs.get("suhu") and menu.suhu == prefs["suhu"]:
        parts.append(f"disajikan {menu.suhu.lower()}")
    if prefs.get("kemanisan") and menu.kemanisan == prefs["kemanisan"]:
        parts.append(f"tingkat kemanisannya {menu.kemanisan.lower()}")
    if prefs.get("max_harga") is not None:
        parts.append(f"harganya Rp{menu.harga_idr:,} masih dalam batas budget".replace(",", "."))
    preferred = set(prefs.get("preferred_flavors") or [])
    matching = preferred.intersection(set(menu.profil_rasa or []))
    if matching:
        parts.append("profil rasanya cocok dengan preferensimu")
    if not parts:
        return "Dipilih karena memiliki skor kemiripan tertinggi pada katalog yang tersedia."
    joined = "; ".join(parts)
    return joined[0].upper() + joined[1:] + "."


def rank_recommendations(
    catalog: list[MenuInput],
    preferences: dict[str, Any],
    top_k: int = 3,
    model: str = "content",
) -> tuple[list[dict[str, Any]], list[str]]:
    if model not in {"content", "hybrid"}:
        raise ValueError("Model harus content atau hybrid.")

    warnings: list[str] = []
    candidates = [m for m in catalog if m.is_active and m.is_available]

    max_harga = preferences.get("max_harga")
    if max_harga is not None:
        candidates = [m for m in candidates if m.harga_idr <= int(max_harga)]

    if preferences.get("kategori"):
        candidates = [m for m in candidates if m.kategori.casefold() == str(preferences["kategori"]).casefold()]

    for pref_key, menu_key in (("suhu", "suhu"), ("kemanisan", "kemanisan")):
        wanted = preferences.get(pref_key)
        if wanted:
            if not any(getattr(m, menu_key) for m in catalog if m.is_active and m.is_available):
                warnings.append(f"CATALOG_ATTRIBUTE_UNAVAILABLE:{pref_key}")
            # Strict matching: unknown attributes are not treated as a match.
            candidates = [m for m in candidates if getattr(m, menu_key) and getattr(m, menu_key).casefold() == str(wanted).casefold()]

    if not candidates:
        return [], sorted(set(warnings))

    query_text = str(preferences.get("query_text") or "").strip()
    if not query_text:
        query_text = " ".join(str(preferences.get(k) or "") for k in ("kategori", "suhu", "kemanisan"))
        if preferences.get("preferred_flavors"):
            query_text += " " + " ".join(preferences["preferred_flavors"])

    documents = [_menu_document(m) for m in catalog]
    try:
        vectorizer = TfidfVectorizer(
            lowercase=True, strip_accents="unicode", ngram_range=(1, 2),
            min_df=1, sublinear_tf=True, stop_words=STOP_WORDS,
            token_pattern=r"(?u)\b\w+\b",
        )
        content_matrix = vectorizer.fit_transform(documents)
        query_vector = vectorizer.transform([query_text])
        similarities = cosine_similarity(query_vector, content_matrix).ravel()
    except ValueError:
        similarities = np.zeros(len(catalog), dtype=float)

    index_by_id = {m.menu_id: idx for idx, m in enumerate(catalog)}
    preferred_flavors = list(preferences.get("preferred_flavors") or [])
    ranked: list[dict[str, Any]] = []
    for menu in candidates:
        text_score = float(similarities[index_by_id[menu.menu_id]])
        flavor_score = _jaccard(menu.profil_rasa or [], preferred_flavors)
        content_score = 0.65 * text_score + 0.35 * flavor_score
        # The production default is the simpler Model 1. The experimental
        # hybrid prior is deliberately not used because its interaction data
        # is synthetic and does not represent real customer behavior.
        final_score = content_score if model == "content" else content_score
        ranked.append({
            "menu_id": menu.menu_id,
            "nama_menu": menu.nama_menu,
            "kategori": menu.kategori,
            "harga_idr": menu.harga_idr,
            "deskripsi": menu.deskripsi,
            "image_url": menu.image_url,
            "suhu": menu.suhu,
            "kemanisan": menu.kemanisan,
            "profil_rasa": menu.profil_rasa,
            "score": round(max(0.0, min(1.0, final_score)), 6),
            "alasan_singkat": build_deterministic_reason(menu, preferences),
            "_menu": menu,
        })

    ranked.sort(key=lambda item: (-item["score"], item["nama_menu"].casefold()))
    return ranked[:top_k], sorted(set(warnings))
