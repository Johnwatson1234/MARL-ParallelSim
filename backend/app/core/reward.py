from __future__ import annotations

from dataclasses import dataclass


@dataclass(slots=True)
class RewardConfig:
    goal: float = 100.0
    obstacle_collision: float = -100.0
    agent_collision: float = -50.0
    step_penalty: float = -1.0
    progress_bonus: float = 5.0
    regress_penalty: float = -5.0


def compute_reward(
    previous_distance: float,
    current_distance: float,
    reached_goal: bool,
    obstacle_collision: bool,
    agent_collision: bool,
    moved: bool,
    config: RewardConfig,
) -> float:
    reward = config.step_penalty if moved else 0.0
    if current_distance < previous_distance:
        reward += config.progress_bonus
    elif current_distance > previous_distance:
        reward += config.regress_penalty

    if obstacle_collision:
        reward += config.obstacle_collision
    if agent_collision:
        reward += config.agent_collision
    if reached_goal:
        reward += config.goal
    return reward
