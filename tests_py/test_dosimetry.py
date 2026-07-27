from __future__ import annotations

import pytest
from hypothesis import given
from hypothesis import strategies as st

from dosemirror.dosimetry import estimate_delivered_dose


def base(duration_hours: float = 24.0) -> dict:
    return {
        "hydrodynamic_size_nm": 142.0,
        "effective_density_kg_m3": 1510.0,
        "liquid_height_mm": 3.1,
        "volume_ml": 0.1,
        "well_area_cm2": 0.32,
        "concentration_ug_ml": 25.0,
        "duration_hours": duration_hours,
    }


def test_zero_duration_has_zero_delivered_fraction() -> None:
    result = estimate_delivered_dose(**base(duration_hours=0))
    assert result.status == "applicable"
    assert result.fraction == pytest.approx(0.0)


def test_missing_effective_density_is_not_identifiable() -> None:
    values = base()
    values["effective_density_kg_m3"] = None
    result = estimate_delivered_dose(**values)
    assert result.status == "not_identifiable"
    assert result.delivered_mass_ug_cm2 is None


def test_longer_exposure_does_not_reduce_deposition() -> None:
    short = estimate_delivered_dose(**base(duration_hours=6))
    long = estimate_delivered_dose(**base(duration_hours=24))
    assert short.fraction is not None
    assert long.fraction is not None
    assert long.fraction >= short.fraction


@given(
    diameter=st.floats(min_value=20, max_value=500, allow_nan=False),
    density=st.floats(min_value=1000, max_value=5000, allow_nan=False),
    height=st.floats(min_value=0.5, max_value=10, allow_nan=False),
    duration=st.floats(min_value=0, max_value=96, allow_nan=False),
)
def test_fraction_is_probability(
    diameter: float,
    density: float,
    height: float,
    duration: float,
) -> None:
    result = estimate_delivered_dose(
        **{
            **base(duration_hours=duration),
            "hydrodynamic_size_nm": diameter,
            "effective_density_kg_m3": density,
            "liquid_height_mm": height,
        }
    )
    assert result.fraction is not None
    assert 0 <= result.fraction <= 1
    assert result.low_fraction is not None
    assert result.high_fraction is not None
    assert result.low_fraction <= result.high_fraction
