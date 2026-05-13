from __future__ import annotations

import heapq
from dataclasses import dataclass
from typing import Optional

import numpy as np

from .environment import ACTION_DELTAS, MultiAgentEnv

ACTION_ORDER = [0, 1, 2, 3, 4]


class BasePolicy:
    def select_actions(self, env: MultiAgentEnv) -> list[int]:
        raise NotImplementedError


class RandomPolicy(BasePolicy):
    def select_actions(self, env: MultiAgentEnv) -> list[int]:
        return [int(env.rng.integers(0, 5)) if not agent.done else 4 for agent in env.agents]


class RuleBasedPolicy(BasePolicy):
    def __init__(self, exploration_rate: float = 0.1) -> None:
        self.exploration_rate = exploration_rate

    def _score_candidate(self, env: MultiAgentEnv, position: tuple[int, int], target: tuple[int, int]) -> float:
        obstacle_penalty = 1000 if position in env.obstacle_cells else 0
        distance = abs(position[0] - target[0]) + abs(position[1] - target[1])
        return distance + obstacle_penalty

    def select_actions(self, env: MultiAgentEnv) -> list[int]:
        occupied = {agent.position for agent in env.agents if not agent.done}
        actions: list[int] = []
        for agent in env.agents:
            if agent.done:
                actions.append(4)
                continue

            if env.rng.random() < self.exploration_rate:
                actions.append(int(env.rng.integers(0, 5)))
                continue

            best_action = 4
            best_score = float("inf")
            for action in ACTION_ORDER:
                dx, dy = ACTION_DELTAS[action]
                candidate = (
                    min(max(agent.position[0] + dx, 0), env.width - 1),
                    min(max(agent.position[1] + dy, 0), env.height - 1),
                )
                crowd_penalty = 10 if candidate in occupied and candidate != agent.position else 0
                score = self._score_candidate(env, candidate, agent.target) + crowd_penalty
                if score < best_score:
                    best_score = score
                    best_action = action
            actions.append(best_action)
        return actions


class AStarPolicy(BasePolicy):
    def _heuristic(self, point: tuple[int, int], target: tuple[int, int]) -> int:
        return abs(point[0] - target[0]) + abs(point[1] - target[1])

    def _neighbors(self, env: MultiAgentEnv, point: tuple[int, int]) -> list[tuple[int, tuple[int, int]]]:
        neighbors: list[tuple[int, tuple[int, int]]] = []
        for action, (dx, dy) in ACTION_DELTAS.items():
            if action == 4:
                continue
            candidate = (point[0] + dx, point[1] + dy)
            if not (0 <= candidate[0] < env.width and 0 <= candidate[1] < env.height):
                continue
            if candidate in env.obstacle_cells:
                continue
            neighbors.append((action, candidate))
        return neighbors

    def _fallback_action(self, env: MultiAgentEnv, start: tuple[int, int], target: tuple[int, int]) -> int:
        best_action = 4
        best_distance = abs(start[0] - target[0]) + abs(start[1] - target[1])
        for action, (dx, dy) in ACTION_DELTAS.items():
            candidate = (start[0] + dx, start[1] + dy)
            if not (0 <= candidate[0] < env.width and 0 <= candidate[1] < env.height):
                continue
            if candidate in env.obstacle_cells:
                continue
            distance = abs(candidate[0] - target[0]) + abs(candidate[1] - target[1])
            if distance < best_distance:
                best_distance = distance
                best_action = action
        return best_action

    def _find_first_action(self, env: MultiAgentEnv, start: tuple[int, int], target: tuple[int, int]) -> int:
        frontier: list[tuple[int, tuple[int, int]]] = [(0, start)]
        came_from: dict[tuple[int, int], tuple[tuple[int, int], int]] = {}
        cost_so_far: dict[tuple[int, int], int] = {start: 0}

        while frontier:
            _, current = heapq.heappop(frontier)
            if current == target:
                break

            for action, candidate in self._neighbors(env, current):
                new_cost = cost_so_far[current] + 1
                if candidate not in cost_so_far or new_cost < cost_so_far[candidate]:
                    cost_so_far[candidate] = new_cost
                    priority = new_cost + self._heuristic(candidate, target)
                    heapq.heappush(frontier, (priority, candidate))
                    came_from[candidate] = (current, action)

        if target not in came_from:
            return self._fallback_action(env, start, target)

        current = target
        first_action = 4
        while current != start:
            previous, action = came_from[current]
            first_action = action
            current = previous
        return first_action

    def select_actions(self, env: MultiAgentEnv) -> list[int]:
        actions: list[int] = []
        for agent in env.agents:
            if agent.done:
                actions.append(4)
                continue
            actions.append(self._find_first_action(env, agent.position, agent.target))
        return actions


@dataclass
class HybridPolicy(BasePolicy):
    rule_policy: RuleBasedPolicy
    rl_agent: Optional[object] = None
    rule_weight: float = 0.7

    def select_actions(self, env: MultiAgentEnv) -> list[int]:
        rule_actions = self.rule_policy.select_actions(env)
        if self.rl_agent is None:
            return rule_actions

        observations = env.get_observations()
        actions: list[int] = []
        for agent in env.agents:
            if agent.done:
                actions.append(4)
                continue
            if env.rng.random() < self.rule_weight:
                actions.append(rule_actions[agent.id])
            else:
                actions.append(int(self.rl_agent.act(np.array(observations[agent.id], dtype=np.float32), greedy=True)))
        return actions


def build_policy(name: str, rl_agent: Optional[object] = None) -> BasePolicy:
    normalized = name.lower()
    if normalized == "random":
        return RandomPolicy()
    if normalized in {"rule-based", "rule", "heuristic"}:
        return RuleBasedPolicy()
    if normalized in {"a-star", "astar"}:
        return AStarPolicy()
    if normalized == "hybrid":
        return HybridPolicy(rule_policy=RuleBasedPolicy(exploration_rate=0.05), rl_agent=rl_agent)
    return RuleBasedPolicy()
