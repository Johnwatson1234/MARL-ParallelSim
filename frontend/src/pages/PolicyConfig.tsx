import React, { useState } from 'react';
import { createSimulation } from '../api';
import { SimulationConfig } from '../types';
import { Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const PolicyConfig: React.FC = () => {
  const navigate = useNavigate();
  const [config, setConfig] = useState<SimulationConfig>({
    mapWidth: 100,
    mapHeight: 100,
    agentCount: 50,
    obstacleDensity: 0.15,
    policy: 'hybrid',
    computeMode: 'gpu-cuda'
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: ['mapWidth', 'mapHeight', 'agentCount', 'obstacleDensity'].includes(name) 
        ? Number(value) 
        : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createSimulation(config);
    navigate('/simulation');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Experiment Configuration</h1>
        <p className="text-muted-foreground mt-1">
          Configure the parameters for the multi-agent simulation and policy settings.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 md:p-8 space-y-8">
          
          {/* Environment Settings */}
          <div>
            <h3 className="text-lg font-medium text-foreground mb-4 pb-2 border-b border-border/50">
              Environment Topology
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Map Width</label>
                <input 
                  type="number" name="mapWidth" value={config.mapWidth} onChange={handleChange}
                  className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Map Height</label>
                <input 
                  type="number" name="mapHeight" value={config.mapHeight} onChange={handleChange}
                  className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Agent Count</label>
                <input 
                  type="number" name="agentCount" value={config.agentCount} onChange={handleChange}
                  className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Obstacle Density (0.0 - 1.0)</label>
                <input 
                  type="number" step="0.01" min="0" max="1" name="obstacleDensity" value={config.obstacleDensity} onChange={handleChange}
                  className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>
          </div>

          {/* Algorithm Settings */}
          <div>
            <h3 className="text-lg font-medium text-foreground mb-4 pb-2 border-b border-border/50">
              Algorithm & Compute
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Decision Policy</label>
                <select 
                  name="policy" value={config.policy} onChange={handleChange}
                  className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="random">Random Policy</option>
                  <option value="rule-based">Rule-based (Heuristic)</option>
                  <option value="a-star">A* Pathfinding</option>
                  <option value="dqn">Deep Q-Network (DQN)</option>
                  <option value="hybrid">Hybrid (Rule + RL)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Compute Backend</label>
                <select 
                  name="computeMode" value={config.computeMode} onChange={handleChange}
                  className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="cpu-serial">CPU (Serial)</option>
                  <option value="cpu-thread">CPU (Multi-threaded)</option>
                  <option value="gpu-cuda">GPU (CUDA Parallel)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-secondary/30 p-6 flex justify-end items-center space-x-4 border-t border-border">
          <button type="button" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Reset Defaults
          </button>
          <button type="submit" className="flex items-center space-x-2 px-6 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors shadow-sm">
            <Save size={18} />
            <span>Save & Initialize</span>
          </button>
        </div>
      </form>
    </div>
  );
};
