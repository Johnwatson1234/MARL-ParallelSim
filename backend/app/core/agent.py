from __future__ import annotations

from dataclasses import dataclass, field
from typing import List, Tuple

Position = Tuple[int, int]


@dataclass
class Agent:
    id: int
    position: Position
    target: Position
    velocity: Position = (0, 0)
    reward: float = 0.0
    done: bool = False
    collided: bool = False
    path_length: float = 0.0
    previous_distance: float = 0.0
    last_action: int = 4
    trajectory: List[Position] = field(default_factory=list)

    def __post_init__(self) -> None:
        if not self.trajectory:
            self.trajectory.append(self.position)

    def to_payload(self) -> dict:
        return {
            "id": self.id,
            "x": self.position[0],
            "y": self.position[1],
            "targetX": self.target[0],
            "targetY": self.target[1],
            "reward": round(self.reward, 3),
            "done": self.done,
            "collided": self.collided,
            "action": self.last_action,
        }
