from __future__ import annotations

from fastapi import APIRouter

from ..core.scheduler import training_manager
from ..schemas.training_schema import TrainingMetricResponse, TrainingStartRequest, TrainingStartResponse

router = APIRouter(prefix="/api/train", tags=["training"])


@router.post("/start", response_model=TrainingStartResponse)
def start_training(payload: TrainingStartRequest) -> dict:
    return training_manager.start(payload.model_dump())


@router.get("/metrics", response_model=list[TrainingMetricResponse])
def get_training_metrics() -> list[dict]:
    return training_manager.metrics()
