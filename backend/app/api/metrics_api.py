from __future__ import annotations

from fastapi import APIRouter

from ..core.scheduler import experiment_manager
from ..schemas.metric_schema import ExperimentResultResponse, PerformanceBenchmarkResponse

router = APIRouter(prefix="/api", tags=["metrics"])


@router.get("/performance/benchmark", response_model=list[PerformanceBenchmarkResponse])
def performance_benchmark() -> list[dict]:
    return experiment_manager.benchmark()


@router.get("/experiments/results", response_model=list[ExperimentResultResponse])
def experiment_results() -> list[dict]:
    return experiment_manager.compare_policies()
