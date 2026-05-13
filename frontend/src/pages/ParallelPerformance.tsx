import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { fetchPerformanceBenchmark } from '../api';
import { PerformanceBenchmark } from '../types';
import { Play } from 'lucide-react';

export const ParallelPerformance: React.FC = () => {
  const [benchmark, setBenchmark] = useState<PerformanceBenchmark[]>([]);

  const loadBenchmark = async () => {
    const data = await fetchPerformanceBenchmark();
    setBenchmark(data);
  };

  useEffect(() => {
    loadBenchmark();
  }, []);

  const agentCounts = benchmark.map(b => b.agentCount);

  const timeOptions = {
    title: { text: 'Execution Time per Step (ms)', textStyle: { color: '#f8fafc', fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    legend: { data: ['CPU Serial', 'CPU Multi-thread', 'GPU CUDA'], textStyle: { color: '#94a3b8' } },
    xAxis: { type: 'category', data: agentCounts, name: 'Agents', splitLine: { show: false } },
    yAxis: { type: 'value', name: 'Time (ms)', splitLine: { lineStyle: { color: '#334155' } } },
    series: [
      { name: 'CPU Serial', type: 'bar', data: benchmark.map(b => b.cpuSerialTime), itemStyle: { color: '#64748b' } },
      { name: 'CPU Multi-thread', type: 'bar', data: benchmark.map(b => b.cpuThreadTime), itemStyle: { color: '#3b82f6' } },
      { name: 'GPU CUDA', type: 'bar', data: benchmark.map(b => b.gpuTime), itemStyle: { color: '#10b981' } }
    ]
  };

  const speedupOptions = {
    title: { text: 'GPU Acceleration Ratio (vs CPU Thread)', textStyle: { color: '#f8fafc', fontSize: 14 } },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: agentCounts, name: 'Agents', splitLine: { show: false } },
    yAxis: { type: 'value', name: 'Speedup (x)', splitLine: { lineStyle: { color: '#334155' } } },
    series: [{
      data: benchmark.map(b => b.speedup),
      type: 'line',
      smooth: true,
      itemStyle: { color: '#f59e0b' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: 'rgba(245, 158, 11, 0.5)' }, { offset: 1, color: 'rgba(245, 158, 11, 0.0)' }]
        }
      }
    }]
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Parallel Computing Performance</h1>
          <p className="text-muted-foreground mt-1">
            Compare execution speeds between CPU and CUDA-accelerated GPU backends.
          </p>
        </div>
        <button
          onClick={loadBenchmark}
          className="flex items-center space-x-2 px-4 py-2 bg-secondary text-foreground font-medium rounded-lg hover:bg-secondary/80 transition-colors border border-border"
        >
          <Play size={18} />
          <span>Run Benchmark</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm h-96">
          <ReactECharts option={timeOptions} style={{ height: '100%', width: '100%' }} theme="dark" />
        </div>
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm h-96">
          <ReactECharts option={speedupOptions} style={{ height: '100%', width: '100%' }} theme="dark" />
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden mt-6">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground bg-secondary/50 uppercase border-b border-border">
            <tr>
              <th className="px-6 py-4">Agent Count</th>
              <th className="px-6 py-4">CPU Serial (ms)</th>
              <th className="px-6 py-4">CPU Thread (ms)</th>
              <th className="px-6 py-4 text-emerald-400">GPU CUDA (ms)</th>
              <th className="px-6 py-4 text-amber-400">Speedup</th>
            </tr>
          </thead>
          <tbody>
            {benchmark.map((row, i) => (
              <tr key={i} className="border-b border-border/50 hover:bg-muted/20">
                <td className="px-6 py-4 font-medium">{row.agentCount}</td>
                <td className="px-6 py-4">{row.cpuSerialTime}</td>
                <td className="px-6 py-4">{row.cpuThreadTime}</td>
                <td className="px-6 py-4 font-bold text-emerald-400">{row.gpuTime}</td>
                <td className="px-6 py-4 font-bold text-amber-400">{row.speedup}x</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
