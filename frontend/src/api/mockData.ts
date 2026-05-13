import { AgentState, SimulationMetrics, TrainingMetric, PerformanceBenchmark } from '../types';

// Generate mock agents
const generateMockAgents = (count: number, width: number, height: number): AgentState[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * width,
    y: Math.random() * height,
    targetX: Math.random() * width,
    targetY: Math.random() * height,
    reward: 0,
    done: false,
    collided: false,
    action: Math.floor(Math.random() * 5),
  }));
};

export const MOCK_AGENTS = generateMockAgents(50, 100, 100);

export const MOCK_OBSTACLES = Array.from({ length: 80 }, () => ({
  x: Math.random() * 100,
  y: Math.random() * 100,
  width: Math.random() * 4 + 1,
  height: Math.random() * 4 + 1,
}));

export const MOCK_SIMULATION_METRICS: SimulationMetrics = {
  step: 120,
  successRate: 0.72,
  collisionRate: 0.08,
  averageReward: 35.6,
  averagePathLength: 45.2,
};

export const MOCK_TRAINING_METRICS: TrainingMetric[] = Array.from({ length: 100 }, (_, i) => {
  const episode = i * 10;
  // Make it look like learning progress
  const progress = i / 100;
  return {
    episode,
    reward: -100 + (progress * 180) + (Math.random() * 10 - 5), // increases
    loss: 0.5 * Math.exp(-progress * 3) + Math.random() * 0.05, // decreases
    successRate: progress * 0.85 + Math.random() * 0.1, // increases
    collisionRate: 0.3 * Math.exp(-progress * 2) + Math.random() * 0.05, // decreases
    epsilon: 1.0 * Math.exp(-progress * 4), // decays
  };
});

export const MOCK_PERFORMANCE_BENCHMARK: PerformanceBenchmark[] = [
  { agentCount: 50, cpuSerialTime: 12, cpuThreadTime: 6, gpuTime: 2, speedup: 6 },
  { agentCount: 100, cpuSerialTime: 28, cpuThreadTime: 12, gpuTime: 3, speedup: 9.3 },
  { agentCount: 200, cpuSerialTime: 85, cpuThreadTime: 35, gpuTime: 4, speedup: 21.2 },
  { agentCount: 500, cpuSerialTime: 340, cpuThreadTime: 120, gpuTime: 8, speedup: 42.5 },
  { agentCount: 1000, cpuSerialTime: 1200, cpuThreadTime: 400, gpuTime: 15, speedup: 80 },
];
