from __future__ import annotations

import json

from backend.app.core.scheduler import training_manager


if __name__ == "__main__":
    result = training_manager.start(
        {
            "algorithm": "q-learning",
            "episodes": 40,
            "learning_rate": 0.1,
            "gamma": 0.99,
            "epsilon": 1.0,
            "batch_size": 64,
            "map_width": 40,
            "map_height": 40,
            "agent_count": 10,
            "obstacle_density": 0.08,
            "compute_mode": "cpu-serial",
        }
    )
    if result["status"] == "already_running":
        print(json.dumps(result, indent=2))
    else:
        training_manager.thread.join()
        print(json.dumps(training_manager.metrics()[-5:], indent=2))
