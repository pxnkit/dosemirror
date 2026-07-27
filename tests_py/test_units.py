import pytest

from dosemirror.normalization import convert


def test_concentration_unit_conversion() -> None:
    assert convert(1, "microgram / milliliter", "milligram / liter") == pytest.approx(1)


def test_dimensionally_invalid_conversion_is_rejected() -> None:
    with pytest.raises(ValueError, match="dimensionally incompatible"):
        convert(1, "nanometer", "hour")
