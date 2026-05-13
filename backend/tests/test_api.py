from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_root_healthcheck() -> None:
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"


def test_create_and_fetch_simulation() -> None:
    response = client.post(
        "/api/simulation/create",
        json={
            "mapWidth": 40,
            "mapHeight": 40,
            "agentCount": 12,
            "obstacleDensity": 0.1,
            "policy": "hybrid",
            "computeMode": "cpu-thread",
        },
    )
    assert response.status_code == 200
    simulation_id = response.json()["simulationId"]

    state = client.get(f"/api/simulation/state/{simulation_id}")
    assert state.status_code == 200
    payload = state.json()
    assert payload["map"]["agentCount"] == 12
    assert len(payload["agents"]) == 12
