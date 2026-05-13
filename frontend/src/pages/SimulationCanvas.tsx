import React, { useState, useEffect, useRef } from 'react';
import { AgentMapCanvas } from '../components/AgentMapCanvas';
import {
  connectSimulationWebSocket,
  fetchSimulationState,
  getCurrentSimulationId,
  pauseSimulation,
  resetSimulation,
  startSimulation,
} from '../api';
import { Play, Pause, RotateCcw, FastForward } from 'lucide-react';
import { AgentState, SimulationMetrics } from '../types';

export const SimulationCanvas: React.FC = () => {
  const [agents, setAgents] = useState<AgentState[]>([]);
  const [obstacles, setObstacles] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<SimulationMetrics | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [mapSize, setMapSize] = useState({ width: 100, height: 100 });
  const socketRef = useRef<WebSocket | null>(null);
  const simulationId = getCurrentSimulationId();

  const loadFrame = async () => {
    const data = await fetchSimulationState(simulationId);
    setAgents(data.agents);
    setObstacles(data.obstacles);
    setMetrics(data.metrics);
    setMapSize({ width: data.map.width, height: data.map.height });
  };

  useEffect(() => {
    loadFrame();
    return () => {
      socketRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (isRunning) {
      socketRef.current?.close();
      socketRef.current = connectSimulationWebSocket(simulationId, {
        onFrame: data => {
          setAgents(data.agents);
          setObstacles(data.obstacles);
          setMetrics(data.metrics);
          setMapSize({ width: data.map.width, height: data.map.height });
        },
      });
    } else {
      socketRef.current?.close();
      socketRef.current = null;
    }
    return () => {
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, [isRunning, simulationId]);

  const handleStart = async () => {
    await startSimulation(simulationId);
    setIsRunning(true);
  };

  const handlePause = async () => {
    await pauseSimulation(simulationId);
    setIsRunning(false);
  };

  const handleReset = async () => {
    setIsRunning(false);
    await resetSimulation(simulationId);
    loadFrame();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col">
      <div className="flex justify-between items-end shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">2D Real-time Simulation</h1>
          <p className="text-muted-foreground mt-1">
            Observe the multi-agent interaction, path planning, and obstacle avoidance.
          </p>
        </div>
        
        <div className="flex items-center space-x-3 bg-card p-2 rounded-lg border border-border shadow-sm">
          <button 
            onClick={isRunning ? handlePause : handleStart}
            className={`p-2 rounded-md flex items-center justify-center transition-colors ${
              isRunning ? 'bg-amber-500/20 text-amber-500 hover:bg-amber-500/30' : 'bg-emerald-500/20 text-emerald-500 hover:bg-emerald-500/30'
            }`}
            title={isRunning ? "Pause" : "Play"}
          >
            {isRunning ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button 
            onClick={handleReset}
            className="p-2 rounded-md flex items-center justify-center bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
            title="Reset"
          >
            <RotateCcw size={20} />
          </button>
          <div className="w-px h-6 bg-border mx-2"></div>
          <button 
            onClick={() => setSpeed(s => s === 1 ? 2 : s === 2 ? 4 : 1)}
            className="p-2 rounded-md flex items-center justify-center bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
            title="Toggle Speed"
          >
            <FastForward size={20} className={speed > 1 ? "text-blue-400" : ""} />
            <span className="ml-1 text-xs font-mono">{speed}x</span>
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex gap-6">
        {/* Main Canvas Area */}
        <div className="flex-1 bg-card border border-border rounded-xl p-4 flex flex-col items-center justify-center shadow-sm relative overflow-hidden">
          <AgentMapCanvas 
            agents={agents} 
            obstacles={obstacles} 
            width={mapSize.width} 
            height={mapSize.height} 
            canvasWidth={600}
            canvasHeight={600}
          />
        </div>

        {/* Status Sidebar */}
        <div className="w-80 shrink-0 space-y-6 flex flex-col">
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-medium text-muted-foreground mb-4">Simulation Metrics</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Step</span>
                  <span className="font-mono text-foreground">{metrics?.step || 0}</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-1.5">
                  <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${Math.min(((metrics?.step || 0) % 500) / 5, 100)}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Success Rate</span>
                  <span className="font-mono text-emerald-400">{((metrics?.successRate || 0) * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-1.5">
                  <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${(metrics?.successRate || 0) * 100}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Collision Rate</span>
                  <span className="font-mono text-red-400">{((metrics?.collisionRate || 0) * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-1.5">
                  <div className="bg-red-500 h-1.5 rounded-full" style={{ width: `${(metrics?.collisionRate || 0) * 100}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex-1 overflow-auto">
             <h3 className="text-sm font-medium text-muted-foreground mb-4">Legend</h3>
             <div className="space-y-3 text-sm">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500 border border-white"></div>
                  <span className="text-foreground">Agent (Normal)</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-red-500 border border-white"></div>
                  <span className="text-foreground">Agent (Collided)</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-sm bg-slate-500"></div>
                  <span className="text-foreground">Obstacle</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/50"></div>
                  <span className="text-foreground">Target Point</span>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
