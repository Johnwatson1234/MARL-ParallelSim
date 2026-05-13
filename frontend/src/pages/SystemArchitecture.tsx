import React from 'react';
import { Layers, Cpu, Network, MonitorPlay } from 'lucide-react';

export const SystemArchitecture: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">System Architecture</h1>
        <p className="text-muted-foreground mt-2">
          MARL-ParallelSim combines React frontend, FastAPI backend, and CUDA acceleration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
        {/* Connection Lines (Visible on md+) */}
        <div className="hidden md:block absolute top-1/2 left-1/4 right-1/4 h-0.5 bg-border -z-10"></div>
        
        {/* Frontend */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-500 mb-4 border border-blue-500/20">
            <MonitorPlay size={32} />
          </div>
          <h3 className="text-lg font-bold text-foreground">Frontend Dashboard</h3>
          <p className="text-sm text-muted-foreground mt-2 mb-6">
            React + TypeScript + Tailwind CSS
          </p>
          <ul className="text-sm text-left w-full space-y-2 text-muted-foreground bg-secondary/50 p-4 rounded-lg">
            <li className="flex items-center"><div className="w-1.5 h-1.5 rounded-full bg-blue-400 mr-2"></div> Real-time 2D Canvas</li>
            <li className="flex items-center"><div className="w-1.5 h-1.5 rounded-full bg-blue-400 mr-2"></div> ECharts Visualizations</li>
            <li className="flex items-center"><div className="w-1.5 h-1.5 rounded-full bg-blue-400 mr-2"></div> Experiment Config</li>
          </ul>
        </div>

        {/* Backend Server */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500 mb-4 border border-emerald-500/20">
            <Network size={32} />
          </div>
          <h3 className="text-lg font-bold text-foreground">FastAPI Server</h3>
          <p className="text-sm text-muted-foreground mt-2 mb-6">
            Python + Uvicorn + WebSockets
          </p>
          <ul className="text-sm text-left w-full space-y-2 text-muted-foreground bg-secondary/50 p-4 rounded-lg">
            <li className="flex items-center"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-2"></div> REST APIs for Control</li>
            <li className="flex items-center"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-2"></div> WebSocket Push (60Hz)</li>
            <li className="flex items-center"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-2"></div> Multi-thread Scheduler</li>
          </ul>
        </div>

        {/* RL & Compute Engine */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-purple-500/10 rounded-full flex items-center justify-center text-purple-500 mb-4 border border-purple-500/20">
            <Cpu size={32} />
          </div>
          <h3 className="text-lg font-bold text-foreground">Compute Engine</h3>
          <p className="text-sm text-muted-foreground mt-2 mb-6">
            PyTorch + CUDA
          </p>
          <ul className="text-sm text-left w-full space-y-2 text-muted-foreground bg-secondary/50 p-4 rounded-lg">
            <li className="flex items-center"><div className="w-1.5 h-1.5 rounded-full bg-purple-400 mr-2"></div> DQN Hybrid Policy</li>
            <li className="flex items-center"><div className="w-1.5 h-1.5 rounded-full bg-purple-400 mr-2"></div> GPU Matrix Operations</li>
            <li className="flex items-center"><div className="w-1.5 h-1.5 rounded-full bg-purple-400 mr-2"></div> Parallel Collision Detection</li>
          </ul>
        </div>
      </div>

      <div className="mt-12 bg-card border border-border rounded-xl p-8 shadow-sm">
        <h3 className="text-xl font-bold mb-6 flex items-center">
          <Layers className="mr-3 text-amber-500" />
          Hybrid Policy Decision Flow
        </h3>
        <div className="bg-secondary/30 rounded-lg p-6 border border-border/50 text-center text-muted-foreground relative">
          <p className="font-mono text-sm">π_hybrid(a|s) = λ * π_rule(a|s) + (1 - λ) * π_rl(a|s)</p>
          <div className="mt-6 flex justify-center items-center space-x-8">
            <div className="p-4 bg-background border border-border rounded-lg shadow-sm">
              <span className="font-medium text-foreground">State (s)</span><br/>
              <span className="text-xs">Agent, Targets, Obstacles</span>
            </div>
            <span>→</span>
            <div className="space-y-4">
               <div className="p-3 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-lg text-sm">Rule Branch (A*, Heuristics)</div>
               <div className="p-3 bg-purple-500/10 text-purple-500 border border-purple-500/20 rounded-lg text-sm">RL Branch (DQN Tensor)</div>
            </div>
            <span>→</span>
            <div className="p-4 bg-background border border-border rounded-lg shadow-sm">
              <span className="font-medium text-foreground">Action (a)</span><br/>
              <span className="text-xs">Move / Stop</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
