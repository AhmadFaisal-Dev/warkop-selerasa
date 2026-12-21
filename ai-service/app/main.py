from __future__ import annotations
from contextlib import AsyncExitStack
import hmac
from typing import Annotated, Any
from fastapi import Depends, FastAPI, Header, HTTPException

from .config import settings
from .schemas import HealthResponse, MenuInput, RecommendRequest, RecommendResponse, RecommendationItem
from .validator import (
    CatalogValidationError,
    load_snapshot,
    validate_catalog,
    validate_llm_explanations,
    validate_assistant_message,
)
from .recommender import deterministic_extract, rank_recommendations
from .llm_client import (
    LLMUnavailableError,
    create_llm_http_client,
    explain_recommendations,
    extract_preferences,
    llm_is_enabled,
)

app = FastAPI(
    title="Warkop Selerasa AI Service",
    description="Layanan rekomendasi menu berbasis katalog untuk Warkop Selerasa.",
    version=settings.service_version,
)


def verify_service_token(
    token: Annotated[str | None, Header(alias="X-AI-Service-Token")] = None,
) -> None:
    expected = settings.ai_service_token
    if expected and (token is None or not hmac.compare_digest(token, expected)):
        raise HTTPException(status_code=401, detail="Unauthorized AI service request.")


def _resolve_catalog(request: RecommendRequest) -> tuple[list[MenuInput], str]:
    if request.catalog is not None:
        try:
            validate_catalog(request.catalog)
        except CatalogValidationError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        return request.catalog, "live_backend"

    if not settings.allow_dummy_catalog:
        raise HTTPException(
            status_code=503,
            detail="Katalog live wajib dikirim oleh backend Express.",
        )
    try:
        return load_snapshot(settings.snapshot_path), "dummy_snapshot"
    except (FileNotFoundError, CatalogValidationError, ValueError) as exc:
        raise HTTPException(status_code=503, detail="Snapshot katalog lokal belum siap.") from exc


def _safe_assistant_message(count: int) -> str:
    if count == 0:
        return "Belum ada menu yang cocok dengan filter tersebut. Coba longgarkan preferensi atau lihat katalog lengkap."
    return f"Aku menemukan {count} pilihan dari katalog yang tersedia. Silakan periksa detail dan pilih menu yang paling kamu suka."


@app.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    snapshot_ready = settings.snapshot_path.exists()
    dataset_ready = snapshot_ready if settings.allow_dummy_catalog else True
    return HealthResponse(
        status="ok" if dataset_ready else "degraded",
        service=settings.service_name,
        service_version=settings.service_version,
        model_version=settings.model_version,
        dataset_ready=dataset_ready,
        catalog_source="dummy_snapshot" if settings.allow_dummy_catalog else "live_backend_required",
    )


@app.post(
    "/api/v1/recommend",
    response_model=RecommendResponse,
    dependencies=[Depends(verify_service_token)],
)
async def recommend(request: RecommendRequest) -> RecommendResponse:
    catalog, catalog_source = _resolve_catalog(request)
    warnings: list[str] = []
    if catalog_source == "dummy_snapshot":
        warnings.append("DUMMY_CATALOG_ACTIVE: hasil hanya untuk pengembangan lokal")

    all_flavors = {flavor for menu in catalog for flavor in menu.profil_rasa}
    parsed: dict[str, Any] = {
        "kategori": None,
        "suhu": None,
        "kemanisan": None,
        "max_harga": None,
        "preferred_flavors": [],
    }
    is_fallback = False
    llm_used = False
    extraction_failed = False
    llm_enabled = llm_is_enabled(settings)

    async with AsyncExitStack() as stack:
        llm_http_client = (
            await stack.enter_async_context(create_llm_http_client(settings))
            if llm_enabled
            else None
        )

        if request.query_text and llm_enabled:
            try:
                extracted = await extract_preferences(
                    request.query_text,
                    settings,
                    client=llm_http_client,
                )
                parsed.update(extracted.model_dump())
                parsed["preferred_flavors"] = [
                    flavor for flavor in parsed.get("preferred_flavors", [])
                    if flavor in all_flavors
                ]
                llm_used = True
            except LLMUnavailableError as exc:
                extraction_failed = True
                is_fallback = True
                warnings.append(exc.code)
                fallback_values = deterministic_extract(request.query_text, all_flavors)
                parsed.update(fallback_values)
        elif request.query_text:
            is_fallback = True
            warnings.append("LLM_NOT_CONFIGURED: deterministic preference parser active")
            parsed.update(deterministic_extract(request.query_text, all_flavors))

        # Explicit backend-validated filters always override LLM extraction.
        explicit = {
            "kategori": request.kategori,
            "suhu": request.suhu,
            "kemanisan": request.kemanisan,
            "max_harga": request.max_harga,
        }
        for key, value in explicit.items():
            if value is not None:
                parsed[key] = value

        parsed["query_text"] = request.query_text or ""
        recommendations, ranking_warnings = rank_recommendations(
            catalog=catalog,
            preferences=parsed,
            top_k=request.top_k,
            model="content",
        )
        warnings.extend(ranking_warnings)

        if not recommendations:
            return RecommendResponse(
                recommendations=[],
                assistant_message=_safe_assistant_message(0),
                model_used=settings.model_version,
                is_fallback=is_fallback,
                warnings=sorted(set(warnings)),
            )

        assistant_message = _safe_assistant_message(len(recommendations))
        llm_reasons: dict[str, str] = {}

        if llm_enabled and not extraction_failed:
            try:
                explanation = await explain_recommendations(
                    query_text=request.query_text or "",
                    preferences=parsed,
                    candidates=recommendations,
                    settings=settings,
                    client=llm_http_client,
                )
                raw_items = [item.model_dump() for item in explanation.recommendations]
                llm_reasons, validation_warnings = validate_llm_explanations(raw_items, recommendations)
                warnings.extend(validation_warnings)
                validated_message = validate_assistant_message(explanation.assistant_message)
                if validated_message:
                    assistant_message = validated_message
                else:
                    warnings.append("LLM_ASSISTANT_MESSAGE_REJECTED")
                llm_used = True
            except LLMUnavailableError as exc:
                is_fallback = True
                warnings.append(exc.code)
        elif llm_enabled and extraction_failed:
            # Avoid a second provider call after extraction has already failed.
            is_fallback = True

    response_items: list[RecommendationItem] = []
    for item in recommendations:
        menu_id = item["menu_id"]
        response_items.append(RecommendationItem(
            menu_id=menu_id,
            nama_menu=item["nama_menu"],
            kategori=item["kategori"],
            harga_idr=item["harga_idr"],
            score=item["score"],
            alasan_singkat=llm_reasons.get(menu_id, item["alasan_singkat"]),
        ))

    model_used = settings.model_version
    if llm_used:
        model_used = f"{settings.model_version}+{settings.gemini_model}"

    return RecommendResponse(
        recommendations=response_items,
        assistant_message=assistant_message,
        model_used=model_used,
        is_fallback=is_fallback,
        warnings=sorted(set(warnings)),
    )
