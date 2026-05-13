from __future__ import annotations

from pydantic import Field

from .simulation_schema import CamelModel


class PerformanceBenchmarkResponse(CamelModel):
    agent_count: int = Field(alias="agentCount")
    cpu_serial_time: float = Field(alias="cpuSerialTime")
    cpu_thread_time: float = Field(alias="cpuThreadTime")
    gpu_time: float = Field(alias="gpuTime")
    speedup: float


class ExperimentResultResponse(CamelModel):
    policy: str
    average_reward: float = Field(alias="averageReward")
    success_rate: float = Field(alias="successRate")
    collision_rate: float = Field(alias="collisionRate")
    average_path_length: float = Field(alias="averagePathLength")
