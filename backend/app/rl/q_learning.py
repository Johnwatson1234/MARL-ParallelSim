from __future__ import annotations

from collections import defaultdict
from typing import Iterable

import numpy as np


class QLearningAgent:
    def __init__(
        self,
        action_dim: int = 5,
        learning_rate: float = 0.1,
        gamma: float = 0.99,
        epsilon: float = 1.0,
        epsilon_decay: float = 0.995,
        epsilon_min: float = 0.05,
    ) -> None:
        self.action_dim = action_dim
        self.learning_rate = learning_rate
        self.gamma = gamma
        self.epsilon = epsilon
        self.epsilon_decay = epsilon_decay
        self.epsilon_min = epsilon_min
        self.q_table: defaultdict[tuple[int, ...], np.ndarray] = defaultdict(lambda: np.zeros(action_dim))

    def _discretize(self, state: Iterable[float]) -> tuple[int, ...]:
        return tuple(int(value * 10) for value in state)

    def act(self, state: Iterable[float], greedy: bool = False) -> int:
        key = self._discretize(state)
        if not greedy and np.random.random() < self.epsilon:
            return int(np.random.randint(0, self.action_dim))
        return int(np.argmax(self.q_table[key]))

    def update(self, state: Iterable[float], action: int, reward: float, next_state: Iterable[float], done: bool) -> None:
        key = self._discretize(state)
        next_key = self._discretize(next_state)
        next_best = 0.0 if done else np.max(self.q_table[next_key])
        td_target = reward + self.gamma * next_best
        td_error = td_target - self.q_table[key][action]
        self.q_table[key][action] += self.learning_rate * td_error
        self.epsilon = max(self.epsilon_min, self.epsilon * self.epsilon_decay)
