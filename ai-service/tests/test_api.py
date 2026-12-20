from fastapi.testclient import TestClient
import pytest

from app import main
from app.main import app
from app.llm_client import LLMUnavailableError
from app.validator import validate_llm_explanations

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["service"] == "warkop-selerasa-ai"
    assert "dataset_ready" in body


def test_valid_recommendation_uses_local_snapshot_fallback(monkeypatch):
    monkeypatch.setattr(main.settings, "llm_api_key", None)
    monkeypatch.setattr(main.settings, "allow_dummy_catalog", True)
    response = client.post("/api/v1/recommend", json={
        "query_text": "Saya ingin kopi panas dengan budget Rp15.000",
        "top_k": 3,
    })
    assert response.status_code == 200, response.text
    body = response.json()
    assert len(body["recommendations"]) == 1
    assert body["recommendations"][0]["nama_menu"] == "Kopi Tubruk Selerasa"
    assert body["is_fallback"] is True
    assert any("LLM_NOT_CONFIGURED" in warning for warning in body["warnings"])
    for item in body["recommendations"]:
        assert item["menu_id"]
        assert item["harga_idr"] <= 15000


def test_empty_query_without_filters_is_rejected():
    response = client.post("/api/v1/recommend", json={"query_text": "   "})
    assert response.status_code == 422


def test_no_matching_candidate_returns_empty_list(monkeypatch):
    monkeypatch.setattr(main.settings, "llm_api_key", None)
    monkeypatch.setattr(main.settings, "allow_dummy_catalog", True)
    response = client.post("/api/v1/recommend", json={
        "query_text": "Cari menu",
        "kategori": "Non-Kopi",
        "suhu": "Hangat",
        "top_k": 3,
    })
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["recommendations"] == []
    assert "Belum ada menu" in body["assistant_message"]


def test_llm_hallucinated_or_mismatched_menu_is_rejected():
    candidates = [{
        "menu_id": "menu-live-1",
        "nama_menu": "Es Kopi Susu",
        "harga_idr": 18000,
    }]
    raw = [
        {"menu_id": "fake-menu", "nama_menu": "Kopi Fiktif", "harga_idr": 10000, "alasan_singkat": "Cocok."},
        {"menu_id": "menu-live-1", "nama_menu": "Es Kopi Susu", "harga_idr": 1000, "alasan_singkat": "Murah."},
        {"menu_id": "menu-live-1", "nama_menu": "Es Kopi Susu", "harga_idr": 18000, "alasan_singkat": "Sesuai preferensimu."},
    ]
    reasons, warnings = validate_llm_explanations(raw, candidates)
    assert reasons == {"menu-live-1": "Sesuai preferensimu."}
    assert "LLM_UNKNOWN_MENU_REJECTED" in warnings
    assert "LLM_MENU_PRICE_MISMATCH_REJECTED" in warnings


@pytest.mark.parametrize("failure_code", ["LLM_TIMEOUT", "LLM_QUOTA_OR_RATE_LIMIT"])
def test_llm_failure_uses_deterministic_fallback(monkeypatch, failure_code):
    monkeypatch.setattr(main.settings, "llm_api_key", "test-key")
    monkeypatch.setattr(main.settings, "allow_dummy_catalog", True)
    monkeypatch.setattr(main, "llm_is_enabled", lambda _settings: True)

    async def timeout(*args, **kwargs):
        raise LLMUnavailableError(failure_code)

    monkeypatch.setattr(main, "extract_preferences", timeout)
    response = client.post("/api/v1/recommend", json={
        "query_text": "minuman dingin harga di bawah Rp20.000",
        "top_k": 3,
    })
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["is_fallback"] is True
    assert failure_code in body["warnings"]
    assert isinstance(body["recommendations"], list)


def test_live_catalog_payload_is_used(monkeypatch):
    monkeypatch.setattr(main.settings, "llm_api_key", None)
    response = client.post("/api/v1/recommend", json={
        "query_text": "kopi panas",
        "top_k": 2,
        "catalog": [{
            "menu_id": "live-uuid-1",
            "nama_menu": "Kopi Tubruk",
            "kategori": "Kopi",
            "harga_idr": 12000,
            "deskripsi": "Kopi hitam panas",
            "is_active": True,
            "is_available": True,
            "suhu": "Panas",
            "kemanisan": "Rendah",
            "profil_rasa": ["kopi", "pahit"]
        }]
    })
    assert response.status_code == 200, response.text
    body = response.json()
    assert len(body["recommendations"]) == 1
    assert body["recommendations"][0]["menu_id"] == "live-uuid-1"
    assert not any("DUMMY_CATALOG_ACTIVE" in w for w in body["warnings"])


def test_unknown_live_attribute_is_not_assumed_to_match(monkeypatch):
    monkeypatch.setattr(main.settings, "llm_api_key", None)
    response = client.post("/api/v1/recommend", json={
        "query_text": "kopi dingin",
        "suhu": "Dingin",
        "catalog": [{
            "menu_id": "live-uuid-2",
            "nama_menu": "Kopi Baru",
            "kategori": "Kopi",
            "harga_idr": 15000,
            "deskripsi": "Kopi dari katalog live",
            "is_active": True,
            "is_available": True
        }]
    })
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["recommendations"] == []
    assert "CATALOG_ATTRIBUTE_UNAVAILABLE:suhu" in body["warnings"]
