from __future__ import annotations
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

Category = Literal["Kopi", "Non-Kopi", "Snack", "Makanan"]
Temperature = Literal["Dingin", "Panas", "Hangat"]
Sweetness = Literal["Rendah", "Sedang", "Tinggi"]


class MenuInput(BaseModel):
    model_config = ConfigDict(extra="ignore", str_strip_whitespace=True)

    menu_id: str = Field(min_length=1, max_length=128)
    nama_menu: str = Field(min_length=1, max_length=200)
    kategori: str = Field(min_length=1, max_length=50)
    harga_idr: int = Field(ge=0)
    deskripsi: str = Field(default="", max_length=1000)
    image_url: str = Field(default="", max_length=2000)
    is_active: bool = False
    is_available: bool = False
    is_favorite: bool = False
    suhu: str | None = Field(default=None, max_length=30)
    kemanisan: str | None = Field(default=None, max_length=30)
    profil_rasa: list[str] = Field(default_factory=list, max_length=30)
    data_status: str = Field(default="LIVE_CATALOG", max_length=40)
    attribute_source: str = Field(default="LIVE_CATALOG", max_length=40)

    @field_validator("profil_rasa", mode="before")
    @classmethod
    def normalize_flavors(cls, value):
        if value is None:
            return []
        if isinstance(value, str):
            return [part.strip() for part in value.split("|") if part.strip()]
        return value


class RecommendRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    query_text: str | None = Field(default=None, max_length=500)
    kategori: Category | None = None
    suhu: Temperature | None = None
    kemanisan: Sweetness | None = None
    max_harga: int | None = Field(default=None, ge=0)
    top_k: int = Field(default=3, ge=1, le=5)
    catalog: list[MenuInput] | None = Field(default=None, max_length=1000)

    @field_validator("query_text")
    @classmethod
    def blank_query_to_none(cls, value):
        if value is None:
            return None
        value = value.strip()
        return value or None

    @model_validator(mode="after")
    def require_query_or_filter(self):
        has_filter = any(
            value is not None
            for value in (self.kategori, self.suhu, self.kemanisan, self.max_harga)
        )
        if not self.query_text and not has_filter:
            raise ValueError("Isi query_text atau setidaknya satu filter preferensi.")
        return self


class RecommendationItem(BaseModel):
    menu_id: str
    nama_menu: str
    kategori: str
    harga_idr: int
    score: float = Field(ge=0, le=1)
    alasan_singkat: str


class RecommendResponse(BaseModel):
    recommendations: list[RecommendationItem]
    assistant_message: str
    model_used: str
    is_fallback: bool
    warnings: list[str] = Field(default_factory=list)


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    service: str
    service_version: str
    model_version: str
    dataset_ready: bool
    catalog_source: str
