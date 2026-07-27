from fastapi.testclient import TestClient

from dosemirror.api.main import app

client = TestClient(app)


def test_health_declares_research_boundary() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["research_use_only"] is True


def test_dosimetry_contract() -> None:
    response = client.post(
        "/v1/dosimetry",
        json={
            "hydrodynamic_size_nm": 142,
            "effective_density_kg_m3": 1510,
            "liquid_height_mm": 3.1,
            "volume_ml": 0.1,
            "well_area_cm2": 0.32,
            "concentration_ug_ml": 25,
            "duration_hours": 24,
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "applicable"
    assert 0 <= payload["fraction"] <= 1


def test_negative_concentration_is_rejected() -> None:
    response = client.post(
        "/v1/dosimetry",
        json={
            "hydrodynamic_size_nm": 142,
            "effective_density_kg_m3": 1510,
            "liquid_height_mm": 3.1,
            "volume_ml": 0.1,
            "well_area_cm2": 0.32,
            "concentration_ug_ml": -1,
            "duration_hours": 24,
        },
    )
    assert response.status_code == 422


def test_correction_requires_evidence_note() -> None:
    response = client.post(
        "/v1/corrections",
        json={
            "study_id": "fixture-001",
            "field": "hydrodynamic_size_nm",
            "value": "140 nm",
            "evidence_note": "",
        },
    )
    assert response.status_code == 422
