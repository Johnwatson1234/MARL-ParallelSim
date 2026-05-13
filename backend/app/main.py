from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.metrics_api import router as metrics_router
from .api.simulation_api import router as simulation_router
from .api.training_api import router as training_router
from .core.scheduler import simulation_manager
from .database.session import Base, engine

app = FastAPI(
    title="MARL-ParallelSim Backend",
    version="1.0.0",
    description="FastAPI backend for the CUDA-accelerated multi-agent reinforcement learning simulator.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(simulation_router)
app.include_router(training_router)
app.include_router(metrics_router)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)
    simulation_manager.ensure_demo()


@app.get("/")
def root() -> dict:
    return {
        "service": "MARL-ParallelSim Backend",
        "status": "ok",
        "docs": "/docs",
        "defaultSimulationId": simulation_manager.latest_id(),
    }
