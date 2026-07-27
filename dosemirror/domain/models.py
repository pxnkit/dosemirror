from __future__ import annotations

from enum import StrEnum
from typing import Any, Generic, TypeVar

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

T = TypeVar("T")


class ImmutableModel(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")


class FieldStatus(StrEnum):
    OBSERVED = "observed"
    DERIVED = "derived"
    IMPUTED = "imputed"
    MISSING = "missing"
    CONFLICTING = "conflicting"


class CompatibilityLabel(StrEnum):
    DIRECT = "direct"
    TRANSLATED = "translated"
    INCOMPATIBLE = "incompatible"
    UNRESOLVED = "unresolved"


class EvidenceSpan(ImmutableModel):
    document_id: str
    page: int = Field(ge=1)
    section: str
    quote: str
    start_offset: int | None = Field(default=None, ge=0)
    end_offset: int | None = Field(default=None, ge=0)
    extraction_method: str = "fixture"


class FieldValue(ImmutableModel, Generic[T]):
    value: T | None = None
    raw_value: str | None = None
    canonical_unit: str | None = None
    status: FieldStatus
    uncertainty: float | None = Field(default=None, ge=0)
    evidence: tuple[EvidenceSpan, ...] = ()
    validator_output: tuple[str, ...] = ()

    @model_validator(mode="after")
    def require_evidence_for_observation(self) -> FieldValue[T]:
        if self.status == FieldStatus.OBSERVED and not self.evidence:
            raise ValueError("observed fields require an evidence span")
        if self.status == FieldStatus.MISSING and self.value is not None:
            raise ValueError("missing fields cannot carry a value")
        return self


class NanomaterialIdentity(ImmutableModel):
    composition: FieldValue[str]
    purity: FieldValue[float] | None = None
    crystal_phase: FieldValue[str] | None = None
    coating: FieldValue[str]
    functionalization: FieldValue[str] | None = None
    shape: FieldValue[str]


class ParticleCharacterization(ImmutableModel):
    primary_size_nm: FieldValue[float]
    hydrodynamic_size_nm: FieldValue[float]
    zeta_potential_mv: FieldValue[float]
    material_density_kg_m3: FieldValue[float]
    effective_density_kg_m3: FieldValue[float]
    agglomeration_state: FieldValue[str] | None = None
    medium: FieldValue[str] | None = None

    @field_validator(
        "primary_size_nm",
        "hydrodynamic_size_nm",
        "material_density_kg_m3",
        "effective_density_kg_m3",
    )
    @classmethod
    def positive_when_present(cls, field: FieldValue[float]) -> FieldValue[float]:
        if field.value is not None and field.value <= 0:
            raise ValueError("size and density values must be positive")
        return field


class BiologicalSystem(ImmutableModel):
    species: FieldValue[str]
    cell_type: FieldValue[str]
    cell_line: FieldValue[str]
    passage: FieldValue[str] | None = None
    culture_conditions: FieldValue[str] | None = None


class ExposureGeometry(ImmutableModel):
    plate_format: FieldValue[str]
    well_area_cm2: FieldValue[float]
    volume_ml: FieldValue[float]
    liquid_height_mm: FieldValue[float]
    duration_hours: FieldValue[float]
    agitation: FieldValue[str] | None = None

    @model_validator(mode="after")
    def validate_geometry(self) -> ExposureGeometry:
        for name in ("well_area_cm2", "volume_ml", "liquid_height_mm"):
            value = getattr(self, name).value
            if value is not None and value <= 0:
                raise ValueError(f"{name} must be positive")
        duration = self.duration_hours.value
        if duration is not None and duration < 0:
            raise ValueError("duration must be nonnegative")
        return self


class DoseStatement(ImmutableModel):
    value: FieldValue[float]
    basis: str
    status: str


class AssayEndpoint(ImmutableModel):
    assay: FieldValue[str]
    biological_construct: FieldValue[str]
    readout: FieldValue[str]
    direction: FieldValue[str]
    time_hours: FieldValue[float]
    unit: FieldValue[str]


class DosimetryModelSpec(ImmutableModel):
    name: str = "reduced-order-settling-diffusion"
    version: str = "0.1.0"
    supported_geometry: str = "static uniform liquid column"
    required_inputs: tuple[str, ...] = (
        "hydrodynamic_size_nm",
        "effective_density_kg_m3",
        "liquid_height_mm",
        "volume_ml",
        "well_area_cm2",
        "concentration_ug_ml",
        "duration_hours",
    )
    assumptions: tuple[str, ...] = (
        "spherical-agglomerate approximation",
        "constant medium viscosity",
        "absorbing cell-facing boundary",
        "no convection or dissolution",
    )


class StudyRecord(ImmutableModel):
    schema_version: str = "1.0.0"
    study_id: str
    title: str
    year: int = Field(ge=1900, le=2200)
    material: NanomaterialIdentity
    characterization: ParticleCharacterization
    biological_system: BiologicalSystem
    geometry: ExposureGeometry
    dose: DoseStatement
    endpoint: AssayEndpoint
    retracted: bool = False
    corrected: bool = False
    notes: str = ""


class TargetExperiment(ImmutableModel):
    composition: str
    coating: str
    shape: str
    primary_size_nm: float = Field(gt=0)
    hydrodynamic_size_nm: float = Field(gt=0)
    zeta_potential_mv: float
    material_density_kg_m3: float = Field(gt=0)
    effective_density_kg_m3: float = Field(gt=0)
    cell_line: str
    assay: str
    well_area_cm2: float = Field(gt=0)
    volume_ml: float = Field(gt=0)
    liquid_height_mm: float = Field(gt=0)
    concentration_ug_ml: float = Field(ge=0)
    duration_hours: float = Field(ge=0)
    dose_metric: str = "mass"
    uncertainty_tolerance: float = Field(default=0.25, ge=0, le=1)
    acquisition_budget: float = Field(default=4, ge=0)


class DoseEstimate(ImmutableModel):
    status: str
    fraction: float | None = None
    low_fraction: float | None = None
    high_fraction: float | None = None
    delivered_mass_ug_cm2: float | None = None
    low_mass_ug_cm2: float | None = None
    high_mass_ug_cm2: float | None = None
    settling_velocity_um_s: float | None = None
    diffusion_coefficient_um2_s: float | None = None
    peclet: float | None = None
    reason: str


class SignedContribution(ImmutableModel):
    feature: str
    value: float
    reason: str


class ComparabilityAssessment(ImmutableModel):
    study_id: str
    label: CompatibilityLabel
    score: float = Field(ge=0, le=1)
    dose: DoseEstimate
    contributions: tuple[SignedContribution, ...]
    exclusions: tuple[str, ...] = ()
    missing_critical: tuple[str, ...] = ()


class AcquisitionAction(ImmutableModel):
    action_type: str
    field: str
    expected_risk_reduction: float = Field(ge=0, le=1)
    cost: float = Field(ge=0)
    latency: str
    human_burden: str
    permitted: bool = True
    metadata: dict[str, Any] = {}
