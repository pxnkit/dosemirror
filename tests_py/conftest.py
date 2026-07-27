from __future__ import annotations

import pytest

from dosemirror.domain.models import (
    AssayEndpoint,
    BiologicalSystem,
    DoseStatement,
    EvidenceSpan,
    ExposureGeometry,
    FieldStatus,
    FieldValue,
    NanomaterialIdentity,
    ParticleCharacterization,
    StudyRecord,
    TargetExperiment,
)


def observed(value, unit: str | None = None):
    return FieldValue(
        value=value,
        raw_value=str(value),
        canonical_unit=unit,
        status=FieldStatus.OBSERVED,
        evidence=(
            EvidenceSpan(
                document_id="fixture-001",
                page=2,
                section="Methods",
                quote=f"Fixture evidence for {value}",
            ),
        ),
    )


def missing(unit: str | None = None):
    return FieldValue(
        value=None,
        canonical_unit=unit,
        status=FieldStatus.MISSING,
    )


@pytest.fixture
def target() -> TargetExperiment:
    return TargetExperiment(
        composition="TiO2",
        coating="PVP",
        shape="spherical",
        primary_size_nm=28,
        hydrodynamic_size_nm=142,
        zeta_potential_mv=-18,
        material_density_kg_m3=4230,
        effective_density_kg_m3=1510,
        cell_line="A549",
        assay="Alamar Blue viability",
        well_area_cm2=0.32,
        volume_ml=0.1,
        liquid_height_mm=3.1,
        concentration_ug_ml=25,
        duration_hours=24,
    )


@pytest.fixture
def study() -> StudyRecord:
    return StudyRecord(
        study_id="fixture-001",
        title="Synthetic titania comparison fixture",
        year=2024,
        material=NanomaterialIdentity(
            composition=observed("TiO2"),
            coating=observed("PVP"),
            shape=observed("spherical"),
        ),
        characterization=ParticleCharacterization(
            primary_size_nm=observed(28.0, "nm"),
            hydrodynamic_size_nm=observed(142.0, "nm"),
            zeta_potential_mv=observed(-18.0, "mV"),
            material_density_kg_m3=observed(4230.0, "kg/m3"),
            effective_density_kg_m3=observed(1510.0, "kg/m3"),
        ),
        biological_system=BiologicalSystem(
            species=observed("human"),
            cell_type=observed("lung epithelial"),
            cell_line=observed("A549"),
        ),
        geometry=ExposureGeometry(
            plate_format=observed("96-well"),
            well_area_cm2=observed(0.32, "cm2"),
            volume_ml=observed(0.1, "mL"),
            liquid_height_mm=observed(3.1, "mm"),
            duration_hours=observed(24.0, "h"),
        ),
        dose=DoseStatement(
            value=observed(25.0, "ug/mL"),
            basis="mass concentration",
            status="nominal",
        ),
        endpoint=AssayEndpoint(
            assay=observed("Alamar Blue viability"),
            biological_construct=observed("metabolic viability"),
            readout=observed("fluorescence"),
            direction=observed("lower is adverse"),
            time_hours=observed(24.0, "h"),
            unit=observed("percent control"),
        ),
    )
