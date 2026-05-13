from __future__ import annotations

import math
import time
from concurrent.futures import ThreadPoolExecutor
from typing import Iterable, Sequence

import numpy as np

try:
    import torch
except Exception:  # pragma: no cover - torch may be unavailable in some environments
    torch = None  # type: ignore[assignment]


class ParallelComputeEngine:
    """Provides interchangeable serial, threaded, and GPU-like batched updates."""

    @staticmethod
    def _clip_positions(positions: np.ndarray, width: int, height: int) -> np.ndarray:
        clipped = positions.copy()
        clipped[:, 0] = np.clip(clipped[:, 0], 0, width - 1)
        clipped[:, 1] = np.clip(clipped[:, 1], 0, height - 1)
        return clipped.astype(int)

    @classmethod
    def update_positions_serial(
        cls,
        positions: np.ndarray,
        actions: np.ndarray,
        width: int,
        height: int,
    ) -> np.ndarray:
        updated = np.empty_like(positions)
        for index in range(len(positions)):
            updated[index] = positions[index] + actions[index]
        return cls._clip_positions(updated, width, height)

    @classmethod
    def update_positions_threaded(
        cls,
        positions: np.ndarray,
        actions: np.ndarray,
        width: int,
        height: int,
    ) -> np.ndarray:
        if len(positions) < 32:
            return cls.update_positions_serial(positions, actions, width, height)

        chunk_count = min(4, len(positions))
        chunk_size = math.ceil(len(positions) / chunk_count)

        def update_chunk(start: int) -> tuple[int, np.ndarray]:
            end = min(start + chunk_size, len(positions))
            return start, positions[start:end] + actions[start:end]

        updated = np.empty_like(positions)
        with ThreadPoolExecutor(max_workers=chunk_count) as executor:
            futures = [executor.submit(update_chunk, i) for i in range(0, len(positions), chunk_size)]
            for future in futures:
                start, chunk = future.result()
                updated[start : start + len(chunk)] = chunk
        return cls._clip_positions(updated, width, height)

    @classmethod
    def update_positions_gpu(
        cls,
        positions: np.ndarray,
        actions: np.ndarray,
        width: int,
        height: int,
    ) -> np.ndarray:
        if torch is None:
            return cls.update_positions_threaded(positions, actions, width, height)

        device = "cuda" if torch.cuda.is_available() else "cpu"
        pos_tensor = torch.as_tensor(positions, dtype=torch.int32, device=device)
        action_tensor = torch.as_tensor(actions, dtype=torch.int32, device=device)
        updated = pos_tensor + action_tensor
        updated[:, 0] = torch.clamp(updated[:, 0], 0, width - 1)
        updated[:, 1] = torch.clamp(updated[:, 1], 0, height - 1)
        return updated.cpu().numpy().astype(int)

    @classmethod
    def update_positions(
        cls,
        positions: np.ndarray,
        actions: np.ndarray,
        width: int,
        height: int,
        mode: str,
    ) -> np.ndarray:
        if mode == "gpu-cuda":
            return cls.update_positions_gpu(positions, actions, width, height)
        if mode == "cpu-thread":
            return cls.update_positions_threaded(positions, actions, width, height)
        return cls.update_positions_serial(positions, actions, width, height)


def benchmark_mode(agent_count: int, mode: str, steps: int = 60, width: int = 100, height: int = 100) -> float:
    rng = np.random.default_rng(agent_count * 17)
    positions = rng.integers(0, min(width, height), size=(agent_count, 2), endpoint=False)
    actions = rng.integers(-1, 2, size=(agent_count, 2), endpoint=False)
    start = time.perf_counter()
    current = positions
    for _ in range(steps):
        current = ParallelComputeEngine.update_positions(current, actions, width, height, mode)
        actions = rng.integers(-1, 2, size=(agent_count, 2), endpoint=False)
    elapsed = time.perf_counter() - start
    return round(elapsed * 1000 / steps, 4)


def build_benchmark(agent_counts: Sequence[int]) -> list[dict]:
    rows: list[dict] = []
    for agent_count in agent_counts:
        cpu_serial = benchmark_mode(agent_count, "cpu-serial")
        cpu_thread = benchmark_mode(agent_count, "cpu-thread")
        gpu = benchmark_mode(agent_count, "gpu-cuda")
        baseline = cpu_thread if cpu_thread > 0 else cpu_serial
        speedup = baseline / gpu if gpu > 0 else 0.0
        rows.append(
            {
                "agentCount": agent_count,
                "cpuSerialTime": round(cpu_serial, 4),
                "cpuThreadTime": round(cpu_thread, 4),
                "gpuTime": round(gpu, 4),
                "speedup": round(speedup, 2),
            }
        )
    return rows
