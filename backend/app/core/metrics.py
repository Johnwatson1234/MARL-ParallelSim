from __future__ import annotations

from statistics import mean
from typing import Iterable

from .agent import Agent


def build_metrics(step: int, agents: Iterable[Agent]) -> dict:
    agent_list = list(agents)
    total = max(len(agent_list), 1)
    collisions = sum(1 for agent in agent_list if agent.collided)
    successes = sum(1 for agent in agent_list if agent.done)
    rewards = [agent.reward for agent in agent_list]
    path_lengths = [agent.path_length for agent in agent_list]

    return {
        "step": step,
        "successRate": successes / total,
        "collisionRate": collisions / total,
        "averageReward": mean(rewards) if rewards else 0.0,
        "averagePathLength": mean(path_lengths) if path_lengths else 0.0,
    }
