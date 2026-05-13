from __future__ import annotations

from collections import Counter
from dataclasses import dataclass
from typing import Iterable, Optional

import numpy as np

from .agent import Agent
from .cuda_engine import ParallelComputeEngine
from .metrics import build_metrics
from .reward import RewardConfig, compute_reward

ACTION_DELTAS = {
    0: (0, -1),
    1: (0, 1),
    2: (-1, 0),
    3: (1, 0),
    4: (0, 0),
}


@dataclass(slots=True)
class Obstacle:
    x: int
    y: int
    width: int = 1
    height: int = 1

    def cells(self) -> Iterable[tuple[int, int]]:
        for dx in range(self.width):
            for dy in range(self.height):
                yield self.x + dx, self.y + dy

    def to_payload(self) -> dict:
        return {"x": self.x, "y": self.y, "width": self.width, "height": self.height}


class MultiAgentEnv:
    def __init__(
        self,
        width: int,
        height: int,
        agent_count: int,
        obstacle_density: float,
        max_steps: int = 500,
        compute_mode: str = "cpu-serial",
        seed: Optional[int] = None,
    ) -> None:
        self.width = width
        self.height = height
        self.agent_count = agent_count
        self.obstacle_density = obstacle_density
        self.max_steps = max_steps
        self.compute_mode = compute_mode
        self.reward_config = RewardConfig()
        self.seed = seed if seed is not None else 7
        self.rng = np.random.default_rng(self.seed)

        self.step_count = 0
        self.obstacles: list[Obstacle] = []
        self.obstacle_cells: set[tuple[int, int]] = set()
        self.agents: list[Agent] = []
        self.reset()

    def _generate_obstacles(self) -> list[Obstacle]:
        obstacle_target = int(self.width * self.height * self.obstacle_density)
        obstacle_target = min(obstacle_target, max(self.width * self.height - (self.agent_count * 2), 0))
        obstacles: list[Obstacle] = []
        occupied: set[tuple[int, int]] = set()

        attempts = 0
        while len(occupied) < obstacle_target and attempts < obstacle_target * 8 + 100:
            attempts += 1
            x = int(self.rng.integers(0, self.width))
            y = int(self.rng.integers(0, self.height))
            if (x, y) in occupied:
                continue
            obstacles.append(Obstacle(x=x, y=y))
            occupied.add((x, y))

        self.obstacle_cells = occupied
        return obstacles

    def _sample_empty_position(self, occupied: set[tuple[int, int]]) -> tuple[int, int]:
        while True:
            x = int(self.rng.integers(0, self.width))
            y = int(self.rng.integers(0, self.height))
            position = (x, y)
            if position not in occupied and position not in self.obstacle_cells:
                return position

    def _initialize_agents(self) -> list[Agent]:
        occupied: set[tuple[int, int]] = set()
        agents: list[Agent] = []
        for agent_id in range(self.agent_count):
            position = self._sample_empty_position(occupied)
            occupied.add(position)
            target = self._sample_empty_position(occupied)
            occupied.add(target)
            previous_distance = self._distance(position, target)
            agents.append(
                Agent(
                    id=agent_id,
                    position=position,
                    target=target,
                    previous_distance=previous_distance,
                )
            )
        return agents

    def _distance(self, source: tuple[int, int], target: tuple[int, int]) -> float:
        return float(abs(source[0] - target[0]) + abs(source[1] - target[1]))

    def _nearest_obstacle_distance(self, position: tuple[int, int]) -> float:
        if not self.obstacle_cells:
            return float(max(self.width, self.height))
        return float(min(self._distance(position, obstacle) for obstacle in self.obstacle_cells))

    def _nearest_agent_distance(self, agent_id: int, position: tuple[int, int]) -> float:
        distances = [
            self._distance(position, other.position)
            for other in self.agents
            if other.id != agent_id and not other.done
        ]
        if not distances:
            return float(max(self.width, self.height))
        return float(min(distances))

    def _get_observation(self, agent: Agent) -> list[float]:
        obstacle_distance = self._nearest_obstacle_distance(agent.position)
        agent_distance = self._nearest_agent_distance(agent.id, agent.position)
        return [
            agent.position[0] / max(self.width - 1, 1),
            agent.position[1] / max(self.height - 1, 1),
            agent.target[0] / max(self.width - 1, 1),
            agent.target[1] / max(self.height - 1, 1),
            obstacle_distance / max(self.width, self.height),
            agent_distance / max(self.width, self.height),
            agent.last_action / 4,
            self.step_count / max(self.max_steps, 1),
        ]

    def reset(self) -> dict:
        self.step_count = 0
        self.obstacles = self._generate_obstacles()
        self.agents = self._initialize_agents()
        return self.get_state()

    def get_observations(self) -> dict[int, list[float]]:
        return {agent.id: self._get_observation(agent) for agent in self.agents}

    def step(self, actions: list[int]) -> tuple[dict, list[float], bool, dict]:
        if len(actions) != self.agent_count:
            raise ValueError(f"Expected {self.agent_count} actions, received {len(actions)}.")

        self.step_count += 1
        positions = np.array([agent.position for agent in self.agents], dtype=int)
        deltas = np.array([ACTION_DELTAS.get(action, (0, 0)) for action in actions], dtype=int)
        proposed_positions = ParallelComputeEngine.update_positions(
            positions,
            deltas,
            self.width,
            self.height,
            self.compute_mode,
        )

        counts = Counter(tuple(position) for position in proposed_positions.tolist())
        rewards: list[float] = []
        infos: list[dict] = []

        for index, agent in enumerate(self.agents):
            if agent.done:
                rewards.append(agent.reward)
                infos.append({"done": True})
                continue

            candidate = tuple(int(value) for value in proposed_positions[index])
            obstacle_collision = candidate in self.obstacle_cells
            agent_collision = counts[candidate] > 1
            moved = candidate != agent.position
            agent.collided = obstacle_collision or agent_collision

            if agent.collided:
                candidate = agent.position
                moved = False

            current_distance = self._distance(candidate, agent.target)
            reached_goal = candidate == agent.target
            reward = compute_reward(
                previous_distance=agent.previous_distance,
                current_distance=current_distance,
                reached_goal=reached_goal,
                obstacle_collision=obstacle_collision,
                agent_collision=agent_collision,
                moved=moved,
                config=self.reward_config,
            )

            if moved:
                agent.path_length += 1.0
            agent.position = candidate
            agent.velocity = ACTION_DELTAS.get(actions[index], (0, 0))
            agent.reward += reward
            agent.done = reached_goal
            agent.previous_distance = current_distance
            agent.last_action = actions[index]
            agent.trajectory.append(candidate)

            rewards.append(reward)
            infos.append(
                {
                    "reached_goal": reached_goal,
                    "obstacle_collision": obstacle_collision,
                    "agent_collision": agent_collision,
                }
            )

        done = self.step_count >= self.max_steps or all(agent.done for agent in self.agents)
        return self.get_state(), rewards, done, {"agents": infos, "metrics": self.get_metrics()}

    def get_metrics(self) -> dict:
        return build_metrics(self.step_count, self.agents)

    def get_state(self) -> dict:
        return {
            "step": self.step_count,
            "agents": [agent.to_payload() for agent in self.agents],
            "obstacles": [obstacle.to_payload() for obstacle in self.obstacles],
            "metrics": self.get_metrics(),
            "map": {
                "width": self.width,
                "height": self.height,
                "agentCount": self.agent_count,
                "obstacleDensity": self.obstacle_density,
                "computeMode": self.compute_mode,
            },
        }
