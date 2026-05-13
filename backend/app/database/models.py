from __future__ import annotations

from sqlalchemy import Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from .session import Base


class SimulationRecord(Base):
    __tablename__ = "simulations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    simulation_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    status: Mapped[str] = mapped_column(String(32), default="created")
    policy: Mapped[str] = mapped_column(String(32))
    compute_mode: Mapped[str] = mapped_column(String(32))
    map_width: Mapped[int] = mapped_column(Integer)
    map_height: Mapped[int] = mapped_column(Integer)
    agent_count: Mapped[int] = mapped_column(Integer)
    obstacle_density: Mapped[float] = mapped_column(Float)


class TrainingMetricRecord(Base):
    __tablename__ = "training_metrics"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    run_id: Mapped[str] = mapped_column(String(64), index=True)
    algorithm: Mapped[str] = mapped_column(String(32))
    episode: Mapped[int] = mapped_column(Integer)
    reward: Mapped[float] = mapped_column(Float)
    loss: Mapped[float] = mapped_column(Float)
    success_rate: Mapped[float] = mapped_column(Float)
    collision_rate: Mapped[float] = mapped_column(Float)
    epsilon: Mapped[float] = mapped_column(Float)
