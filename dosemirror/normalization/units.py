from __future__ import annotations

from typing import Any

from pint import DimensionalityError, UnitRegistry

UNITS: Any = UnitRegistry()


def convert(value: float, source_unit: str, target_unit: str) -> float:
    try:
        return float((value * UNITS(source_unit)).to(target_unit).magnitude)
    except DimensionalityError as exc:
        raise ValueError(
            f"cannot convert {source_unit} to dimensionally incompatible {target_unit}"
        ) from exc
