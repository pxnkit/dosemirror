from __future__ import annotations

from dosemirror.acquisition import select_action
from dosemirror.compatibility import assess
from dosemirror.domain.models import CompatibilityLabel, FieldStatus, FieldValue


def test_complete_aligned_study_is_direct(target, study) -> None:
    result = assess(target, study)
    assert result.label == CompatibilityLabel.DIRECT
    assert result.dose.status == "applicable"


def test_cell_line_mismatch_is_hard_incompatible(target, study) -> None:
    incompatible = study.model_copy(
        update={
            "biological_system": study.biological_system.model_copy(
                update={
                    "cell_line": study.biological_system.cell_line.model_copy(
                        update={"value": "THP-1"}
                    )
                }
            )
        }
    )
    result = assess(target, incompatible)
    assert result.label == CompatibilityLabel.INCOMPATIBLE
    assert "Biological system is incompatible" in result.exclusions


def test_missing_hydrodynamic_size_causes_abstention_and_action(target, study) -> None:
    unresolved = study.model_copy(
        update={
            "characterization": study.characterization.model_copy(
                update={
                    "hydrodynamic_size_nm": FieldValue(
                        value=None,
                        canonical_unit="nm",
                        status=FieldStatus.MISSING,
                    )
                }
            )
        }
    )
    result = assess(target, unresolved)
    assert result.label == CompatibilityLabel.UNRESOLVED
    action = select_action(result, budget=4)
    assert action is not None
    assert action.field == "hydrodynamic size"


def test_over_budget_action_is_not_selected(target, study) -> None:
    unresolved = study.model_copy(
        update={
            "characterization": study.characterization.model_copy(
                update={
                    "effective_density_kg_m3": FieldValue(
                        value=None,
                        canonical_unit="kg/m3",
                        status=FieldStatus.MISSING,
                    )
                }
            )
        }
    )
    assert select_action(assess(target, unresolved), budget=1) is None
