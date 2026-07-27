from __future__ import annotations

from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

from dosemirror.acquisition import select_action
from dosemirror.benchmark import run_smoke
from dosemirror.domain.models import ComparabilityAssessment
from dosemirror.dosimetry import estimate_delivered_dose

app = FastAPI(
    title="DoseMirror API",
    version="0.1.0",
    description=(
        "Research-only API for mechanism-aware comparison and bounded "
        "delivered-dose estimates"
    ),
)


class DoseRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    hydrodynamic_size_nm: float | None = Field(default=None, gt=0)
    effective_density_kg_m3: float | None = Field(default=None, gt=0)
    liquid_height_mm: float | None = Field(default=None, gt=0)
    volume_ml: float | None = Field(default=None, gt=0)
    well_area_cm2: float | None = Field(default=None, gt=0)
    concentration_ug_ml: float | None = Field(default=None, ge=0)
    duration_hours: float | None = Field(default=None, ge=0)


class ActionRequest(BaseModel):
    assessment: ComparabilityAssessment
    budget: float = Field(ge=0)


class CorrectionRequest(BaseModel):
    study_id: str
    field: str
    value: str
    evidence_note: str


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "service": "dosemirror",
        "research_use_only": True,
    }


@app.post("/v1/dosimetry")
def dosimetry(request: DoseRequest) -> dict[str, Any]:
    return estimate_delivered_dose(**request.model_dump()).model_dump()


@app.post("/v1/acquisition/select")
def acquisition(request: ActionRequest) -> dict[str, Any]:
    action = select_action(request.assessment, request.budget)
    return {
        "action": action.model_dump() if action else None,
        "stopping_reason": None if action else "no permissible positive-value action",
    }


@app.post("/v1/corrections", status_code=202)
def correction(request: CorrectionRequest) -> dict[str, Any]:
    if not request.evidence_note.strip():
        raise HTTPException(422, "corrections require an evidence note")
    return {
        "status": "queued_for_review",
        "study_id": request.study_id,
        "field": request.field,
    }


@app.post("/v1/abstain")
def abstain(reason: str = "critical evidence is missing") -> JSONResponse:
    return JSONResponse(
        {
            "label": "unresolved",
            "reason": reason,
            "research_use_only": True,
        }
    )


@app.get("/v1/benchmark/smoke")
def smoke(seed: int = 202507) -> dict[str, Any]:
    return run_smoke(seed=seed)
