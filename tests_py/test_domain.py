from __future__ import annotations

import pytest
from pydantic import ValidationError

from dosemirror.domain.models import FieldStatus, FieldValue, TargetExperiment


def test_observed_field_requires_evidence() -> None:
    with pytest.raises(ValidationError, match="observed fields require"):
        FieldValue(value=12.0, status=FieldStatus.OBSERVED)


def test_missing_field_cannot_carry_value() -> None:
    with pytest.raises(ValidationError, match="missing fields cannot"):
        FieldValue(value=12.0, status=FieldStatus.MISSING)


def test_target_rejects_impossible_geometry(target: TargetExperiment) -> None:
    with pytest.raises(ValidationError):
        target.model_copy(update={"well_area_cm2": 0}).model_validate(
            target.model_copy(update={"well_area_cm2": 0}).model_dump()
        )


def test_models_are_immutable(target: TargetExperiment) -> None:
    with pytest.raises(ValidationError):
        target.composition = "ZnO"
