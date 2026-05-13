from __future__ import annotations

from collections import defaultdict
from typing import DefaultDict, List

from fastapi import WebSocket


class SimulationConnectionManager:
    def __init__(self) -> None:
        self.connections: DefaultDict[str, List[WebSocket]] = defaultdict(list)

    async def connect(self, simulation_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self.connections[simulation_id].append(websocket)

    def disconnect(self, simulation_id: str, websocket: WebSocket) -> None:
        if websocket in self.connections[simulation_id]:
            self.connections[simulation_id].remove(websocket)
        if not self.connections[simulation_id]:
            self.connections.pop(simulation_id, None)

    async def broadcast(self, simulation_id: str, payload: dict) -> None:
        stale: list[WebSocket] = []
        for websocket in self.connections.get(simulation_id, []):
            try:
                await websocket.send_json(payload)
            except Exception:
                stale.append(websocket)
        for websocket in stale:
            self.disconnect(simulation_id, websocket)


ws_manager = SimulationConnectionManager()
