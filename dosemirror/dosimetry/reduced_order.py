from __future__ import annotations

import math
from typing import cast

from dosemirror.domain.models import DoseEstimate

GRAVITY_M_S2 = 9.80665
BOLTZMANN_J_K = 1.380649e-23
TEMPERATURE_K = 310.15
VISCOSITY_PA_S = 0.00069
MEDIUM_DENSITY_KG_M3 = 1000.0


def _transport(
    diameter_nm: float,
    effective_density_kg_m3: float,
    liquid_height_mm: float,
    duration_hours: float,
) -> tuple[float, float, float, float]:
    diameter_m = diameter_nm * 1e-9
    height_m = liquid_height_mm * 1e-3
    density_contrast = max(0.0, effective_density_kg_m3 - MEDIUM_DENSITY_KG_M3)
    settling_velocity = (
        density_contrast * GRAVITY_M_S2 * diameter_m**2
    ) / (18.0 * VISCOSITY_PA_S)
    diffusion = BOLTZMANN_J_K * TEMPERATURE_K / (
        3.0 * math.pi * VISCOSITY_PA_S * diameter_m
    )
    rate = settling_velocity / height_m + math.pi**2 * diffusion / (4.0 * height_m**2)
    fraction = min(1.0, max(0.0, 1.0 - math.exp(-rate * duration_hours * 3600.0)))
    peclet = settling_velocity * height_m / max(diffusion, 1e-30)
    return fraction, settling_velocity, diffusion, peclet


def estimate_delivered_dose(
    *,
    hydrodynamic_size_nm: float | None,
    effective_density_kg_m3: float | None,
    liquid_height_mm: float | None,
    volume_ml: float | None,
    well_area_cm2: float | None,
    concentration_ug_ml: float | None,
    duration_hours: float | None,
) -> DoseEstimate:
    values = (
        hydrodynamic_size_nm,
        effective_density_kg_m3,
        liquid_height_mm,
        volume_ml,
        well_area_cm2,
        concentration_ug_ml,
        duration_hours,
    )
    if any(value is None for value in values):
        return DoseEstimate(
            status="not_identifiable",
            reason=(
                "Hydrodynamic size, effective density, geometry, concentration, "
                "and duration are required"
            ),
        )

    diameter, density, height, volume, area, concentration, duration = cast(
        tuple[float, float, float, float, float, float, float],
        values,
    )
    if (
        diameter <= 0
        or density <= 0
        or height <= 0
        or volume <= 0
        or area <= 0
        or concentration < 0
        or duration < 0
    ):
        return DoseEstimate(
            status="out_of_scope",
            reason="Positive size, density, geometry, and nonnegative exposure are required",
        )

    center = _transport(diameter, density, height, duration)
    corners = (
        _transport(diameter * 0.85, density * 0.90, height * 1.05, duration),
        _transport(diameter * 1.15, density * 1.10, height * 0.95, duration),
        _transport(diameter * 0.85, density * 1.10, height * 1.05, duration),
        _transport(diameter * 1.15, density * 0.90, height * 0.95, duration),
    )
    low_fraction = min(item[0] for item in corners)
    high_fraction = max(item[0] for item in corners)
    administered_mass_per_area = concentration * volume / area

    return DoseEstimate(
        status="applicable",
        fraction=center[0],
        low_fraction=low_fraction,
        high_fraction=high_fraction,
        delivered_mass_ug_cm2=administered_mass_per_area * center[0],
        low_mass_ug_cm2=administered_mass_per_area * low_fraction,
        high_mass_ug_cm2=administered_mass_per_area * high_fraction,
        settling_velocity_um_s=center[1] * 1e6,
        diffusion_coefficient_um2_s=center[2] * 1e12,
        peclet=center[3],
        reason=(
            "Reduced-order settling and diffusion model for a static uniform "
            "liquid column. This is not a full ISDD implementation"
        ),
    )
