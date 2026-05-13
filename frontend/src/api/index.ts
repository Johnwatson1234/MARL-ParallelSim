import { PerformanceBenchmark, SimulationConfig, TrainingMetric } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL ?? "ws://localhost:8000";
const CURRENT_SIMULATION_KEY = "marl-current-simulation-id";

type SimulationStateResponse = {
  step: number;
  agents: Array<{
    id: number;
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    reward: number;
    done: boolean;
    collided: boolean;
    action?: number;
  }>;
  obstacles: Array<{ x: number; y: number; width: number; height: number }>;
  metrics: {
    step: number;
    successRate: number;
    collisionRate: number;
    averageReward: number;
    averagePathLength: number;
  };
  map: {
    width: number;
    height: number;
    agentCount: number;
    obstacleDensity: number;
    computeMode: string;
  };
};

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
};

export const setCurrentSimulationId = (simulationId: string) => {
  localStorage.setItem(CURRENT_SIMULATION_KEY, simulationId);
};

export const getCurrentSimulationId = () => {
  return localStorage.getItem(CURRENT_SIMULATION_KEY) ?? "demo";
};

export const createSimulation = async (config: SimulationConfig) => {
  const response = await request<{ simulationId: string; status: string }>("/api/simulation/create", {
    method: "POST",
    body: JSON.stringify({
      mapWidth: config.mapWidth,
      mapHeight: config.mapHeight,
      agentCount: config.agentCount,
      obstacleDensity: config.obstacleDensity,
      policy: config.policy,
      computeMode: config.computeMode,
    }),
  });
  setCurrentSimulationId(response.simulationId);
  return response;
};

export const startSimulation = async (simulationId: string) => {
  return request<{ simulationId: string; status: string }>("/api/simulation/start", {
    method: "POST",
    body: JSON.stringify({ simulationId }),
  });
};

export const pauseSimulation = async (simulationId: string) => {
  return request<{ simulationId: string; status: string }>("/api/simulation/pause", {
    method: "POST",
    body: JSON.stringify({ simulationId }),
  });
};

export const resetSimulation = async (simulationId: string) => {
  return request<{ simulationId: string; status: string }>("/api/simulation/reset", {
    method: "POST",
    body: JSON.stringify({ simulationId }),
  });
};

export const fetchSimulationState = async (simulationId: string) => {
  try {
    return await request<SimulationStateResponse>(`/api/simulation/state/${simulationId}`);
  } catch (error) {
    if (simulationId !== "demo") {
      setCurrentSimulationId("demo");
      return request<SimulationStateResponse>("/api/simulation/state/demo");
    }
    throw error;
  }
};

export const connectSimulationWebSocket = (
  simulationId: string,
  handlers: {
    onFrame: (payload: SimulationStateResponse) => void;
    onError?: (event: Event) => void;
  },
) => {
  const socket = new WebSocket(`${WS_BASE_URL}/api/simulation/ws/simulation/${simulationId}`);

  socket.onmessage = event => {
    const payload = JSON.parse(event.data) as SimulationStateResponse & { type?: string };
    if (payload.type === "frame") {
      handlers.onFrame({
        step: payload.step,
        agents: payload.agents,
        obstacles: payload.obstacles ?? [],
        metrics: payload.metrics,
        map: payload.map ?? { width: 100, height: 100, agentCount: payload.agents.length, obstacleDensity: 0, computeMode: "unknown" },
      });
      return;
    }
    handlers.onFrame(payload);
  };

  socket.onerror = event => {
    handlers.onError?.(event);
  };

  return socket;
};

export const startTraining = async (params?: Partial<{
  algorithm: "dqn" | "q-learning";
  episodes: number;
  learningRate: number;
  gamma: number;
  epsilon: number;
  batchSize: number;
  mapWidth: number;
  mapHeight: number;
  agentCount: number;
  obstacleDensity: number;
  computeMode: "cpu-serial" | "cpu-thread" | "gpu-cuda";
}>) => {
  return request<{ status: string; runId: string }>("/api/train/start", {
    method: "POST",
    body: JSON.stringify({
      algorithm: params?.algorithm ?? "dqn",
      episodes: params?.episodes ?? 120,
      learningRate: params?.learningRate ?? 0.001,
      gamma: params?.gamma ?? 0.99,
      epsilon: params?.epsilon ?? 1.0,
      batchSize: params?.batchSize ?? 64,
      mapWidth: params?.mapWidth ?? 60,
      mapHeight: params?.mapHeight ?? 60,
      agentCount: params?.agentCount ?? 16,
      obstacleDensity: params?.obstacleDensity ?? 0.12,
      computeMode: params?.computeMode ?? "cpu-thread",
    }),
  });
};

export const fetchTrainingMetrics = async () => {
  return request<TrainingMetric[]>("/api/train/metrics");
};

export const fetchPerformanceBenchmark = async () => {
  return request<PerformanceBenchmark[]>("/api/performance/benchmark");
};
