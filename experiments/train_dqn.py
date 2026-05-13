from __future__ import annotations

import json

from backend.app.core.scheduler import training_manager


if __name__ == "__main__":
    result = training_manager.start(
        {
            "algorithm": "dqn",
            "episodes": 40,
            "learning_rate": 0.001,
            "gamma": 0.99,
            "epsilon": 1.0,
            "batch_size": 64,
            "map_width": 50,
            "map_height": 50,
            "agent_count": 12,
            "obstacle_density": 0.12,
            "compute_mode": "cpu-thread",
        }
    )
    if result["status"] == "already_running":
        print(json.dumps(result, indent=2))
    else:
        training_manager.thread.join()
        print(json.dumps(training_manager.metrics()[-5:], indent=2))
