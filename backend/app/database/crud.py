from __future__ import annotations

from sqlalchemy import delete, select

from .models import SimulationRecord, TrainingMetricRecord
from .session import Session


def upsert_simulation(
    session: Session,
    *,
    simulation_id: str,
    status: str,
    policy: str,
    compute_mode: str,
    map_width: int,
    map_height: int,
    agent_count: int,
    obstacle_density: float,
) -> None:
    record = session.execute(
        select(SimulationRecord).where(SimulationRecord.simulation_id == simulation_id)
    ).scalar_one_or_none()
    if record is None:
        record = SimulationRecord(
            simulation_id=simulation_id,
            status=status,
            policy=policy,
            compute_mode=compute_mode,
            map_width=map_width,
            map_height=map_height,
            agent_count=agent_count,
            obstacle_density=obstacle_density,
        )
        session.add(record)
    else:
        record.status = status
        record.policy = policy
        record.compute_mode = compute_mode
        record.map_width = map_width
        record.map_height = map_height
        record.agent_count = agent_count
        record.obstacle_density = obstacle_density
    session.commit()


def clear_training_metrics(session: Session, run_id: str) -> None:
    session.execute(delete(TrainingMetricRecord).where(TrainingMetricRecord.run_id == run_id))
    session.commit()


def insert_training_metric(
    session: Session,
    *,
    run_id: str,
    algorithm: str,
    episode: int,
    reward: float,
    loss: float,
    success_rate: float,
    collision_rate: float,
    epsilon: float,
) -> None:
    session.add(
        TrainingMetricRecord(
            run_id=run_id,
            algorithm=algorithm,
            episode=episode,
            reward=reward,
            loss=loss,
            success_rate=success_rate,
            collision_rate=collision_rate,
            epsilon=epsilon,
        )
    )
    session.commit()


def list_training_metrics(session: Session, run_id: str) -> list[TrainingMetricRecord]:
    result = session.execute(
        select(TrainingMetricRecord)
        .where(TrainingMetricRecord.run_id == run_id)
        .order_by(TrainingMetricRecord.episode.asc())
    )
    return list(result.scalars())
