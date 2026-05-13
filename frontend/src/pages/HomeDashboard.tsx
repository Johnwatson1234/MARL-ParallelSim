import React, { useEffect, useState } from 'react';
import { StatCard } from '../components/StatCard';
import { fetchPerformanceBenchmark, fetchSimulationState, getCurrentSimulationId } from '../api';
import { Target, Zap, Activity, Users } from 'lucide-react';
import { PerformanceBenchmark, SimulationMetrics } from '../types';

export const HomeDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SimulationMetrics | null>(null);
  const [profile, setProfile] = useState<{ agentCount: number; computeMode: string; width: number; height: number; obstacleDensity: number } | null>(null);
  const [benchmark, setBenchmark] = useState<PerformanceBenchmark[]>([]);

  useEffect(() => {
    const simulationId = getCurrentSimulationId();
    fetchSimulationState(simulationId).then(data => {
      setMetrics(data.metrics);
      setProfile({
        agentCount: data.map.agentCount,
        computeMode: data.map.computeMode,
        width: data.map.width,
        height: data.map.height,
        obstacleDensity: data.map.obstacleDensity,
      });
    });
    fetchPerformanceBenchmark().then(data => setBenchmark(data));
  }, []);

  const bestSpeedup = benchmark.length > 0 ? Math.max(...benchmark.map(item => item.speedup)) : null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">System Overview</h1>
        <p className="text-muted-foreground mt-2">
          Monitor the real-time status of the multi-agent reinforcement learning simulation.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Active Agents" 
          value={profile ? String(profile.agentCount) : '--'} 
          icon={<Users size={20} />} 
          trend="100% Active" 
          trendUp={true} 
        />
        <StatCard 
          title="Success Rate" 
          value={metrics ? `${(metrics.successRate * 100).toFixed(1)}%` : '--'} 
          icon={<Target size={20} />} 
          trend="+5.2%" 
          trendUp={true} 
        />
        <StatCard 
          title="Average Reward" 
          value={metrics ? metrics.averageReward.toFixed(1) : '--'} 
          icon={<Activity size={20} />} 
          trend="+12.4" 
          trendUp={true} 
        />
        <StatCard 
          title="GPU Speedup" 
          value={bestSpeedup ? `${bestSpeedup.toFixed(1)}x` : '--'} 
          icon={<Zap size={20} />} 
          trend="vs CPU Thread" 
          trendUp={true} 
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-lg font-medium mb-4">System Architecture</h3>
          <div className="bg-secondary/30 rounded-lg p-6 border border-border/50 flex flex-col items-center justify-center text-center space-y-4">
            <div className="flex items-center space-x-4">
              <div className="px-4 py-2 bg-blue-500/10 text-blue-400 rounded-md border border-blue-500/20">Frontend Dashboard</div>
              <span className="text-muted-foreground">↔</span>
              <div className="px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-md border border-emerald-500/20">FastAPI Backend</div>
              <span className="text-muted-foreground">↔</span>
              <div className="px-4 py-2 bg-purple-500/10 text-purple-400 rounded-md border border-purple-500/20">CUDA Engine</div>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Hybrid Policy Model (Rule-based + DQN) running in parallel across GPU threads.
            </p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-lg font-medium mb-4">Current Experiment Profile</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground">Algorithm</span>
              <span className="font-medium text-foreground">Hybrid (A* + DQN)</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground">Compute Mode</span>
              <span className="font-medium text-emerald-400">{profile?.computeMode ?? 'GPU Parallel (CUDA)'}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-muted-foreground">Map Size</span>
              <span className="font-medium text-foreground">{profile ? `${profile.width} x ${profile.height}` : '--'}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-muted-foreground">Obstacle Density</span>
              <span className="font-medium text-foreground">{profile ? `${(profile.obstacleDensity * 100).toFixed(0)}%` : '--'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
