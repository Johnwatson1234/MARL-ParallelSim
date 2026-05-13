from __future__ import annotations

from typing import Literal

from pydantic import Field

from .simulation_schema import CamelModel


class TrainingStartRequest(CamelModel):
    algorithm: Literal["dqn", "q-learning"] = "dqn"
    episodes: int = Field(default=120, ge=10, le=5000)
    learning_rate: float = Field(alias="learningRate", default=0.001, gt=0)
    gamma: float = Field(default=0.99, gt=0, le=1)
    epsilon: float = Field(default=1.0, ge=0, le=1)
    batch_size: int = Field(alias="batchSize", default=64, ge=8, le=512)
    map_width: int = Field(alias="mapWidth", default=60, ge=10, le=300)
    map_height: int = Field(alias="mapHeight", default=60, ge=10, le=300)
    agent_count: int = Field(alias="agentCount", default=16, ge=1, le=128)
    obstacle_density: float = Field(alias="obstacleDensity", default=0.12, ge=0.0, le=0.4)
    compute_mode: Literal["cpu-serial", "cpu-thread", "gpu-cuda"] = Field(alias="computeMode", default="cpu-thread")


class TrainingStartResponse(CamelModel):
    status: str
    run_id: str = Field(alias="runId")


class TrainingMetricResponse(CamelModel):
    episode: int
    reward: float
    loss: float
    success_rate: float = Field(alias="successRate")
    collision_rate: float = Field(alias="collisionRate")
    epsilon: float
