from __future__ import annotations

import asyncio
import time
from pathlib import Path
from threading import Event, Lock, Thread
from uuid import uuid4

import numpy as np

from ..database import crud
from ..database.session import get_session
from ..rl.dqn import DQNAgent
from ..rl.q_learning import QLearningAgent
from ..websocket.simulation_ws import ws_manager
from .cuda_engine import build_benchmark
from .environment import MultiAgentEnv
from .policy import BasePolicy, HybridPolicy, build_policy


class SimulationRuntime:
    def __init__(
        self,
        simulation_id: str,
        *,
        width: int,
        height: int,
        agent_count: int,
        obstacle_density: float,
        policy_name: str,
        compute_mode: str,
        max_steps: int,
    ) -> None:
        self.simulation_id = simulation_id
        self.width = width
        self.height = height
        self.agent_count = agent_count
        self.obstacle_density = obstacle_density
        self.policy_name = policy_name
        self.compute_mode = compute_mode
        self.max_steps = max_steps
        self.lock = Lock()
        self.stop_event = Event()
        self.running = False
        self.interval = 0.1
        self.env = MultiAgentEnv(
            width=width,
            height=height,
            agent_count=agent_count,
            obstacle_density=obstacle_density,
            max_steps=max_steps,
            compute_mode=compute_mode,
        )
        self.rl_agent = self._load_rl_agent()
        self.policy = self._build_policy()
        self.thread = Thread(target=self._loop, daemon=True, name=f"sim-{simulation_id}")

    def _load_rl_agent(self) -> DQNAgent | None:
        model_path = Path(__file__).resolve().parents[3] / "data" / "models" / "dqn_latest.pt"
        if self.policy_name not in {"dqn", "hybrid"} or not model_path.exists():
            return None
        agent = DQNAgent(state_dim=8, action_dim=5, epsilon=0.0)
        agent.load(model_path)
        return agent

    def _build_policy(self) -> BasePolicy:
        if self.policy_name == "dqn" and self.rl_agent is not None:
            return HybridPolicy(rule_policy=build_policy("rule-based"), rl_agent=self.rl_agent, rule_weight=0.0)
        return build_policy(self.policy_name, rl_agent=self.rl_agent)

    def ensure_started(self) -> None:
        if not self.thread.is_alive():
            self.thread = Thread(target=self._loop, daemon=True, name=f"sim-{self.simulation_id}")
            self.thread.start()

    def _persist_status(self, status: str) -> None:
        session = get_session()
        try:
            crud.upsert_simulation(
                session,
                simulation_id=self.simulation_id,
                status=status,
                policy=self.policy_name,
                compute_mode=self.compute_mode,
                map_width=self.width,
                map_height=self.height,
                agent_count=self.agent_count,
                obstacle_density=self.obstacle_density,
            )
        finally:
            session.close()

    def start(self) -> dict:
        self.ensure_started()
        self.running = True
        self._persist_status("running")
        return {"simulationId": self.simulation_id, "status": "running"}

    def pause(self) -> dict:
        self.running = False
        self._persist_status("paused")
        return {"simulationId": self.simulation_id, "status": "paused"}

    def reset(self) -> dict:
        with self.lock:
            self.running = False
            state = self.env.reset()
        self._persist_status("reset")
        asyncio.run(self._broadcast_frame(state))
        return {"simulationId": self.simulation_id, "status": "reset"}

    def get_state(self) -> dict:
        with self.lock:
            return self.env.get_state()

    def stop(self) -> None:
        self.running = False
        self.stop_event.set()

    async def _broadcast_frame(self, state: dict) -> None:
        await ws_manager.broadcast(
            self.simulation_id,
            {
                "type": "frame",
                "step": state["step"],
                "agents": state["agents"],
                "obstacles": state["obstacles"],
                "metrics": state["metrics"],
            },
        )

    def _loop(self) -> None:
        while not self.stop_event.is_set():
            if not self.running:
                time.sleep(self.interval)
                continue

            with self.lock:
                actions = self.policy.select_actions(self.env)
                state, _, done, _ = self.env.step(actions)
            asyncio.run(self._broadcast_frame(state))

            if done:
                self.running = False
                self._persist_status("completed")
            time.sleep(self.interval)


class SimulationManager:
    def __init__(self) -> None:
        self.runtimes: dict[str, SimulationRuntime] = {}

    def ensure_demo(self) -> None:
        if "demo" not in self.runtimes:
            runtime = SimulationRuntime(
                "demo",
                width=100,
                height=100,
                agent_count=50,
                obstacle_density=0.15,
                policy_name="hybrid",
                compute_mode="gpu-cuda",
                max_steps=500,
            )
            self.runtimes["demo"] = runtime
            runtime._persist_status("created")

    def create(self, **kwargs: object) -> dict:
        simulation_id = f"sim_{uuid4().hex[:8]}"
        runtime = SimulationRuntime(simulation_id, **kwargs)
        self.runtimes[simulation_id] = runtime
        runtime._persist_status("created")
        return {"simulationId": simulation_id, "status": "created"}

    def get(self, simulation_id: str) -> SimulationRuntime:
        if simulation_id == "demo":
            self.ensure_demo()
        if simulation_id not in self.runtimes:
            raise KeyError(f"Simulation '{simulation_id}' does not exist.")
        return self.runtimes[simulation_id]

    def latest_id(self) -> str:
        if self.runtimes:
            return list(self.runtimes.keys())[-1]
        self.ensure_demo()
        return "demo"


class TrainingManager:
    def __init__(self) -> None:
        self.run_id = "train_default"
        self.history: list[dict] = []
        self.status = "idle"
        self.thread: Thread | None = None

    def start(self, config: dict) -> dict:
        if self.thread and self.thread.is_alive():
            return {"status": "already_running", "runId": self.run_id}

        self.run_id = f"train_{uuid4().hex[:8]}"
        self.history = []
        self.status = "running"
        self.thread = Thread(target=self._train, args=(config,), daemon=True, name=f"train-{self.run_id}")
        self.thread.start()
        return {"status": "training_started", "runId": self.run_id}

    def _record_metric(self, algorithm: str, metric: dict) -> None:
        self.history.append(metric)
        session = get_session()
        try:
            crud.insert_training_metric(
                session,
                run_id=self.run_id,
                algorithm=algorithm,
                episode=metric["episode"],
                reward=metric["reward"],
                loss=metric["loss"],
                success_rate=metric["successRate"],
                collision_rate=metric["collisionRate"],
                epsilon=metric["epsilon"],
            )
        finally:
            session.close()

    def _prepare_storage(self) -> None:
        session = get_session()
        try:
            crud.clear_training_metrics(session, self.run_id)
        finally:
            session.close()

    def _train(self, config: dict) -> None:
        self._prepare_storage()
        algorithm = config["algorithm"]
        episodes = config["episodes"]
        batch_size = config["batch_size"]
        env = MultiAgentEnv(
            width=config["map_width"],
            height=config["map_height"],
            agent_count=config["agent_count"],
            obstacle_density=config["obstacle_density"],
            max_steps=120,
            compute_mode=config["compute_mode"],
            seed=17,
        )

        if algorithm == "q-learning":
            learner = QLearningAgent(
                learning_rate=config["learning_rate"],
                gamma=config["gamma"],
                epsilon=config["epsilon"],
            )
            for episode in range(1, episodes + 1):
                env.reset()
                done = False
                episode_reward = 0.0
                while not done:
                    observations = env.get_observations()
                    actions = [learner.act(observations[agent.id]) for agent in env.agents]
                    _, rewards, done, _ = env.step(actions)
                    next_observations = env.get_observations()
                    for agent in env.agents:
                        learner.update(
                            observations[agent.id],
                            actions[agent.id],
                            rewards[agent.id],
                            next_observations[agent.id],
                            agent.done,
                        )
                    episode_reward += float(sum(rewards))

                metrics = env.get_metrics()
                self._record_metric(
                    algorithm,
                    {
                        "episode": episode,
                        "reward": round(episode_reward / env.agent_count, 4),
                        "loss": 0.0,
                        "successRate": round(metrics["successRate"], 4),
                        "collisionRate": round(metrics["collisionRate"], 4),
                        "epsilon": round(learner.epsilon, 4),
                    },
                )
        else:
            learner = DQNAgent(
                state_dim=8,
                action_dim=5,
                learning_rate=config["learning_rate"],
                gamma=config["gamma"],
                epsilon=config["epsilon"],
            )
            for episode in range(1, episodes + 1):
                env.reset()
                done = False
                losses: list[float] = []
                episode_reward = 0.0
                while not done:
                    observations = env.get_observations()
                    actions = [
                        learner.act(np.array(observations[agent.id], dtype=np.float32))
                        for agent in env.agents
                    ]
                    _, rewards, done, _ = env.step(actions)
                    next_observations = env.get_observations()
                    for agent in env.agents:
                        learner.remember(
                            np.array(observations[agent.id], dtype=np.float32),
                            actions[agent.id],
                            rewards[agent.id],
                            np.array(next_observations[agent.id], dtype=np.float32),
                            agent.done,
                        )
                    loss = learner.train_step(batch_size=batch_size)
                    if loss is not None:
                        losses.append(loss)
                    episode_reward += float(sum(rewards))

                metrics = env.get_metrics()
                self._record_metric(
                    algorithm,
                    {
                        "episode": episode,
                        "reward": round(episode_reward / env.agent_count, 4),
                        "loss": round(float(np.mean(losses)) if losses else 0.0, 6),
                        "successRate": round(metrics["successRate"], 4),
                        "collisionRate": round(metrics["collisionRate"], 4),
                        "epsilon": round(learner.epsilon, 4),
                    },
                )
            learner.save(Path(__file__).resolve().parents[3] / "data" / "models" / "dqn_latest.pt")

        self.status = "completed"

    def metrics(self) -> list[dict]:
        return self.history


class ExperimentManager:
    def compare_policies(self) -> list[dict]:
        results: list[dict] = []
        for policy_name in ["random", "rule-based", "a-star", "hybrid"]:
            rewards: list[float] = []
            success_rates: list[float] = []
            collision_rates: list[float] = []
            path_lengths: list[float] = []
            for seed in range(3):
                env = MultiAgentEnv(
                    width=50,
                    height=50,
                    agent_count=20,
                    obstacle_density=0.12,
                    max_steps=120,
                    compute_mode="cpu-thread",
                    seed=seed,
                )
                policy = build_policy(policy_name)
                done = False
                while not done:
                    _, _, done, _ = env.step(policy.select_actions(env))
                metrics = env.get_metrics()
                rewards.append(metrics["averageReward"])
                success_rates.append(metrics["successRate"])
                collision_rates.append(metrics["collisionRate"])
                path_lengths.append(metrics["averagePathLength"])

            results.append(
                {
                    "policy": policy_name,
                    "averageReward": round(float(np.mean(rewards)), 4),
                    "successRate": round(float(np.mean(success_rates)), 4),
                    "collisionRate": round(float(np.mean(collision_rates)), 4),
                    "averagePathLength": round(float(np.mean(path_lengths)), 4),
                }
            )
        return results

    def benchmark(self) -> list[dict]:
        return build_benchmark([50, 100, 200, 500, 1000])


simulation_manager = SimulationManager()
training_manager = TrainingManager()
experiment_manager = ExperimentManager()
