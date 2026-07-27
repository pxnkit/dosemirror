from __future__ import annotations

from dosemirror.domain.models import AcquisitionAction, ComparabilityAssessment

OPTIONS = {
    "hydrodynamic size": AcquisitionAction(
        action_type="inspect_or_measure",
        field="hydrodynamic size",
        expected_risk_reduction=0.31,
        cost=2,
        latency="minutes to days",
        human_burden="low to medium",
    ),
    "effective density": AcquisitionAction(
        action_type="search_or_measure",
        field="effective density",
        expected_risk_reduction=0.26,
        cost=3,
        latency="minutes to days",
        human_burden="medium",
    ),
    "liquid height": AcquisitionAction(
        action_type="inspect_document",
        field="liquid height",
        expected_risk_reduction=0.22,
        cost=1,
        latency="minutes",
        human_burden="low",
    ),
}


def select_action(
    assessment: ComparabilityAssessment,
    budget: float,
) -> AcquisitionAction | None:
    permissible = [
        OPTIONS[field]
        for field in assessment.missing_critical
        if field in OPTIONS and OPTIONS[field].cost <= budget
    ]
    if not permissible:
        return None
    return max(
        permissible,
        key=lambda action: action.expected_risk_reduction / max(action.cost, 1e-9),
    )
