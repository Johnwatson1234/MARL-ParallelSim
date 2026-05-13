from __future__ import annotations

import json

from backend.app.core.scheduler import experiment_manager


if __name__ == "__main__":
    print(json.dumps(experiment_manager.compare_policies(), indent=2))
