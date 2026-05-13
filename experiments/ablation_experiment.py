from __future__ import annotations

import json

from backend.app.core.environment import MultiAgentEnv
from backend.app.core.policy import build_policy


def run_ablation(obstacle_density: float) -> dict:
    env = MultiAgentEnv(
        width=50,
        height=50,
        agent_count=20,
        obstacle_density=obstacle_density,
        compute_mode="cpu-thread",
        max_steps=120,
    )
    policy = build_policy("hybrid")
    done = False
    while not done:
        _, _, done, _ = env.step(policy.select_actions(env))
    metrics = env.get_metrics()
    metrics["obstacleDensity"] = obstacle_density
    return metrics


if __name__ == "__main__":
    rows = [run_ablation(density) for density in (0.05, 0.1, 0.15, 0.2)]
    print(json.dumps(rows, indent=2))
