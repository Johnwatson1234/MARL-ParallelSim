export interface AgentState {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  reward: number;
  done: boolean;
  collided: boolean;
  action?: number; // 0: Up, 1: Down, 2: Left, 3: Right, 4: Stop
}

export interface SimulationMetrics {
  step: number;
  successRate: number;
  collisionRate: number;
  averageReward: number;
  averagePathLength: number;
}

export interface TrainingMetric {
  episode: number;
  reward: number;
  loss: number;
  successRate: number;
  collisionRate: number;
  epsilon?: number;
}

export interface PerformanceBenchmark {
  agentCount: number;
  cpuSerialTime: number; // ms
  cpuThreadTime: number; // ms
  gpuTime: number;       // ms
  speedup: number;
}

export interface SimulationConfig {
  mapWidth: number;
  mapHeight: number;
  agentCount: number;
  obstacleDensity: number;
  policy: "random" | "rule-based" | "a-star" | "dqn" | "hybrid";
  computeMode: "cpu-serial" | "cpu-thread" | "gpu-cuda";
}
