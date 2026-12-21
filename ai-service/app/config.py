from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


AI_SERVICE_ROOT = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    ai_service_host: str = "0.0.0.0"
    ai_service_port: int = 8000
    service_name: str = "warkop-selerasa-ai"
    service_version: str = "0.2.0"
    model_version: str = "content_weighted_v1"

    # Local development may use the clearly-labelled CSV snapshot.
    # Set ALLOW_DUMMY_CATALOG=false in production; Express must send live catalog.
    allow_dummy_catalog: bool = True
    catalog_snapshot_path: str = "data/menu_catalog_dummy.csv"

    llm_provider: str = "gemini"
    llm_api_key: str | None = None
    gemini_model: str = "gemini-3.5-flash-lite"
    llm_thinking_level: str | None = None
    llm_timeout_seconds: float = 12.0

    # Optional shared secret between Express and FastAPI. If set, every
    # /api/v1/recommend request must provide X-AI-Service-Token.
    ai_service_token: str | None = None

    @property
    def snapshot_path(self) -> Path:
        path = Path(self.catalog_snapshot_path)
        return path if path.is_absolute() else AI_SERVICE_ROOT / path


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
