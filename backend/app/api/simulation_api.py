from __future__ import annotations

from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect

from ..core.scheduler import simulation_manager
from ..schemas.simulation_schema import (
    SimulationActionRequest,
    SimulationCreateRequest,
    SimulationCreateResponse,
    SimulationStateResponse,
    SimulationStatusResponse,
)
from ..websocket.simulation_ws import ws_manager

router = APIRouter(prefix="/api/simulation", tags=["simulation"])


@router.post("/create", response_model=SimulationCreateResponse)
def create_simulation(payload: SimulationCreateRequest) -> dict:
    return simulation_manager.create(
        width=payload.map_width,
        height=payload.map_height,
        agent_count=payload.agent_count,
        obstacle_density=payload.obstacle_density,
        policy_name=payload.policy,
        compute_mode=payload.compute_mode,
        max_steps=payload.max_steps,
    )


@router.post("/start", response_model=SimulationStatusResponse)
def start_simulation(payload: SimulationActionRequest) -> dict:
    try:
        return simulation_manager.get(payload.simulation_id).start()
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/pause", response_model=SimulationStatusResponse)
def pause_simulation(payload: SimulationActionRequest) -> dict:
    try:
        return simulation_manager.get(payload.simulation_id).pause()
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/reset", response_model=SimulationStatusResponse)
def reset_simulation(payload: SimulationActionRequest) -> dict:
    try:
        return simulation_manager.get(payload.simulation_id).reset()
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/state/{simulation_id}", response_model=SimulationStateResponse)
def get_simulation_state(simulation_id: str) -> dict:
    try:
        if simulation_id == "current":
            simulation_id = simulation_manager.latest_id()
        return simulation_manager.get(simulation_id).get_state()
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.websocket("/ws/simulation/{simulation_id}")
async def simulation_websocket(websocket: WebSocket, simulation_id: str) -> None:
    try:
        runtime = simulation_manager.get(simulation_id if simulation_id != "current" else simulation_manager.latest_id())
    except KeyError:
        await websocket.close(code=4404)
        return

    resolved_id = runtime.simulation_id
    await ws_manager.connect(resolved_id, websocket)
    await websocket.send_json({"type": "snapshot", **runtime.get_state()})
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(resolved_id, websocket)
