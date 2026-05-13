from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class CamelModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True)


class SimulationCreateRequest(CamelModel):
    map_width: int = Field(alias="mapWidth", ge=10, le=300)
    map_height: int = Field(alias="mapHeight", ge=10, le=300)
    agent_count: int = Field(alias="agentCount", ge=1, le=1000)
    obstacle_density: float = Field(alias="obstacleDensity", ge=0.0, le=0.5)
    policy: Literal["random", "rule-based", "a-star", "dqn", "hybrid"] = "hybrid"
    compute_mode: Literal["cpu-serial", "cpu-thread", "gpu-cuda"] = Field(alias="computeMode")
    max_steps: int = Field(default=500, alias="maxSteps", ge=10, le=5000)


class SimulationActionRequest(CamelModel):
    simulation_id: str = Field(alias="simulationId")


class SimulationStatusResponse(CamelModel):
    simulation_id: str = Field(alias="simulationId")
    status: str


class SimulationCreateResponse(SimulationStatusResponse):
    pass


class AgentStateResponse(CamelModel):
    id: int
    x: int
    y: int
    target_x: int = Field(alias="targetX")
    target_y: int = Field(alias="targetY")
    reward: float
    done: bool
    collided: bool
    action: int | None = None


class ObstacleResponse(CamelModel):
    x: int
    y: int
    width: int
    height: int


class SimulationMetricsResponse(CamelModel):
    step: int
    success_rate: float = Field(alias="successRate")
    collision_rate: float = Field(alias="collisionRate")
    average_reward: float = Field(alias="averageReward")
    average_path_length: float = Field(alias="averagePathLength")


class SimulationStateResponse(CamelModel):
    step: int
    agents: list[AgentStateResponse]
    obstacles: list[ObstacleResponse]
    metrics: SimulationMetricsResponse
    map: dict
