from __future__ import annotations

from dosemirror.domain.models import (
    ComparabilityAssessment,
    CompatibilityLabel,
    FieldStatus,
    SignedContribution,
    StudyRecord,
    TargetExperiment,
)
from dosemirror.dosimetry import estimate_delivered_dose


def _same(left: str | None, right: str) -> bool:
    return left is not None and left.strip().lower() == right.strip().lower()


def assess(target: TargetExperiment, study: StudyRecord) -> ComparabilityAssessment:
    gates = (
        ("Material identity", study.material.composition.value, target.composition),
        ("Surface chemistry", study.material.coating.value, target.coating),
        ("Biological system", study.biological_system.cell_line.value, target.cell_line),
        ("Endpoint construct", study.endpoint.assay.value, target.assay),
    )
    contributions: list[SignedContribution] = []
    exclusions: list[str] = []
    for feature, candidate, expected in gates:
        passing = _same(candidate, expected)
        contributions.append(
            SignedContribution(
                feature=feature,
                value=0.2 if passing else -1.0,
                reason=f"{candidate or 'missing'} compared with {expected}",
            )
        )
        if not passing:
            exclusions.append(f"{feature} is incompatible")

    critical = (
        ("hydrodynamic size", study.characterization.hydrodynamic_size_nm),
        ("effective density", study.characterization.effective_density_kg_m3),
        ("liquid height", study.geometry.liquid_height_mm),
    )
    missing = tuple(
        name
        for name, field in critical
        if field.status in {FieldStatus.MISSING, FieldStatus.CONFLICTING}
    )
    dose = estimate_delivered_dose(
        hydrodynamic_size_nm=study.characterization.hydrodynamic_size_nm.value
        if study.characterization.hydrodynamic_size_nm.status != FieldStatus.CONFLICTING
        else None,
        effective_density_kg_m3=study.characterization.effective_density_kg_m3.value
        if study.characterization.effective_density_kg_m3.status
        != FieldStatus.CONFLICTING
        else None,
        liquid_height_mm=study.geometry.liquid_height_mm.value,
        volume_ml=study.geometry.volume_ml.value,
        well_area_cm2=study.geometry.well_area_cm2.value,
        concentration_ug_ml=study.dose.value.value,
        duration_hours=study.geometry.duration_hours.value,
    )
    contributions.append(
        SignedContribution(
            feature="Dosimetry applicability",
            value=0.2 if dose.status == "applicable" else 0.0,
            reason=dose.reason,
        )
    )

    if exclusions or study.retracted:
        label = CompatibilityLabel.INCOMPATIBLE
        score = 0.15
    elif missing or dose.status != "applicable":
        label = CompatibilityLabel.UNRESOLVED
        score = 0.58
    else:
        nominal = study.dose.value.value or 0.0
        ratio = nominal / max(target.concentration_ug_ml, 1e-9)
        label = (
            CompatibilityLabel.DIRECT
            if 0.8 <= ratio <= 1.2
            else CompatibilityLabel.TRANSLATED
        )
        score = 0.92 if label == CompatibilityLabel.DIRECT else 0.81

    return ComparabilityAssessment(
        study_id=study.study_id,
        label=label,
        score=score,
        dose=dose,
        contributions=tuple(contributions),
        exclusions=tuple(exclusions),
        missing_critical=missing,
    )
