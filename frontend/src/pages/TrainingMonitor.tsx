import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { fetchTrainingMetrics, startTraining } from '../api';
import { TrainingMetric } from '../types';
import { BrainCircuit, Play } from 'lucide-react';

export const TrainingMonitor: React.FC = () => {
  const [metrics, setMetrics] = useState<TrainingMetric[]>([]);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    const load = () => fetchTrainingMetrics().then(data => setMetrics(data));
    load();
    const timer = window.setInterval(load, 1500);
    return () => window.clearInterval(timer);
  }, []);

  const handleStartTraining = async () => {
    setIsStarting(true);
    try {
      await startTraining();
      const data = await fetchTrainingMetrics();
      setMetrics(data);
    } finally {
      setIsStarting(false);
    }
  };

  const episodes = metrics.map(m => m.episode);

  const rewardOptions = {
    title: { text: 'Episode Reward', textStyle: { color: '#f8fafc', fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: episodes, splitLine: { show: false } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#334155' } } },
    series: [{
      data: metrics.map(m => m.reward),
      type: 'line',
      smooth: true,
      itemStyle: { color: '#3b82f6' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: 'rgba(59, 130, 246, 0.5)' }, { offset: 1, color: 'rgba(59, 130, 246, 0.0)' }]
        }
      }
    }]
  };

  const successRateOptions = {
    title: { text: 'Success & Collision Rate', textStyle: { color: '#f8fafc', fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    legend: { data: ['Success Rate', 'Collision Rate'], textStyle: { color: '#94a3b8' } },
    xAxis: { type: 'category', data: episodes, splitLine: { show: false } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#334155' } } },
    series: [
      {
        name: 'Success Rate',
        data: metrics.map(m => m.successRate),
        type: 'line',
        smooth: true,
        itemStyle: { color: '#10b981' }
      },
      {
        name: 'Collision Rate',
        data: metrics.map(m => m.collisionRate),
        type: 'line',
        smooth: true,
        itemStyle: { color: '#ef4444' }
      }
    ]
  };

  const lossOptions = {
    title: { text: 'Training Loss', textStyle: { color: '#f8fafc', fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: episodes, splitLine: { show: false } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#334155' } } },
    series: [{
      data: metrics.map(m => m.loss),
      type: 'line',
      itemStyle: { color: '#8b5cf6' }
    }]
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Training Monitor</h1>
          <p className="text-muted-foreground mt-1">
            Real-time visualization of Deep Q-Network (DQN) training metrics.
          </p>
        </div>
        <button
          onClick={handleStartTraining}
          disabled={isStarting}
          className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-60"
        >
          <Play size={18} />
          <span>{isStarting ? 'Launching...' : 'Start Training'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-card border border-border p-4 rounded-xl flex items-center space-x-4 shadow-sm">
          <div className="p-3 bg-blue-500/20 text-blue-500 rounded-lg"><BrainCircuit size={24} /></div>
          <div>
            <p className="text-sm text-muted-foreground">Algorithm</p>
            <p className="text-lg font-bold">DQN (PyTorch)</p>
          </div>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
          <p className="text-sm text-muted-foreground">Current Episode</p>
          <p className="text-2xl font-bold">{metrics.length > 0 ? metrics[metrics.length - 1].episode : 0}</p>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
          <p className="text-sm text-muted-foreground">Epsilon (Exploration)</p>
          <p className="text-2xl font-bold">{metrics.length > 0 ? metrics[metrics.length - 1].epsilon?.toFixed(3) : 1.0}</p>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
          <p className="text-sm text-muted-foreground">Latest Loss</p>
          <p className="text-2xl font-bold text-purple-400">{metrics.length > 0 ? metrics[metrics.length - 1].loss.toFixed(4) : 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm h-80">
          <ReactECharts option={rewardOptions} style={{ height: '100%', width: '100%' }} theme="dark" opts={{ renderer: 'canvas' }} />
        </div>
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm h-80">
          <ReactECharts option={successRateOptions} style={{ height: '100%', width: '100%' }} theme="dark" />
        </div>
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm h-80 lg:col-span-2">
          <ReactECharts option={lossOptions} style={{ height: '100%', width: '100%' }} theme="dark" />
        </div>
      </div>
    </div>
  );
};
