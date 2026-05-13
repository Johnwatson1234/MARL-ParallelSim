import React from 'react';
import { Download } from 'lucide-react';

export const ExperimentReport: React.FC = () => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Experiment Results</h1>
          <p className="text-muted-foreground mt-1">
            Ablation studies, policy comparisons, and exportable data for academic reporting.
          </p>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors shadow-sm">
          <Download size={18} />
          <span>Export Data (CSV)</span>
        </button>
      </div>

      <div className="space-y-8 mt-8">
        {/* Ablation Study */}
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-medium">Table 1: Policy Ablation Study</h3>
            <p className="text-sm text-muted-foreground mt-1">Comparison of success rates, collisions, and path efficiency across different strategy combinations.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground bg-secondary/50 uppercase border-b border-border">
                <tr>
                  <th className="px-6 py-4">Experiment Group</th>
                  <th className="px-6 py-4 text-center">Rule Policy</th>
                  <th className="px-6 py-4 text-center">RL (DQN)</th>
                  <th className="px-6 py-4 text-center">Success Rate</th>
                  <th className="px-6 py-4 text-center">Collision Rate</th>
                  <th className="px-6 py-4 text-center">Avg Path Length</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/50 hover:bg-muted/20">
                  <td className="px-6 py-4 font-medium">Baseline (Random)</td>
                  <td className="px-6 py-4 text-center text-muted-foreground">×</td>
                  <td className="px-6 py-4 text-center text-muted-foreground">×</td>
                  <td className="px-6 py-4 text-center">4.2%</td>
                  <td className="px-6 py-4 text-center">85.3%</td>
                  <td className="px-6 py-4 text-center">--</td>
                </tr>
                <tr className="border-b border-border/50 hover:bg-muted/20">
                  <td className="px-6 py-4 font-medium">Rule-Only</td>
                  <td className="px-6 py-4 text-center text-emerald-500">√</td>
                  <td className="px-6 py-4 text-center text-muted-foreground">×</td>
                  <td className="px-6 py-4 text-center">65.8%</td>
                  <td className="px-6 py-4 text-center">15.2%</td>
                  <td className="px-6 py-4 text-center">62.4</td>
                </tr>
                <tr className="border-b border-border/50 hover:bg-muted/20">
                  <td className="px-6 py-4 font-medium">RL-Only (DQN)</td>
                  <td className="px-6 py-4 text-center text-muted-foreground">×</td>
                  <td className="px-6 py-4 text-center text-emerald-500">√</td>
                  <td className="px-6 py-4 text-center">72.1%</td>
                  <td className="px-6 py-4 text-center">12.5%</td>
                  <td className="px-6 py-4 text-center">48.6</td>
                </tr>
                <tr className="border-b border-border/50 hover:bg-muted/20 bg-primary/5">
                  <td className="px-6 py-4 font-bold text-primary">Hybrid Policy (Ours)</td>
                  <td className="px-6 py-4 text-center text-emerald-500">√</td>
                  <td className="px-6 py-4 text-center text-emerald-500">√</td>
                  <td className="px-6 py-4 text-center font-bold">92.4%</td>
                  <td className="px-6 py-4 text-center font-bold">2.1%</td>
                  <td className="px-6 py-4 text-center font-bold">41.2</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Heatmap Placeholder */}
        <div className="bg-card border border-border rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-medium mb-4">Trajectory Heatmap Comparison</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-secondary/30 rounded-lg aspect-square border border-border/50 flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-radial from-red-500/20 via-transparent to-transparent opacity-50"></div>
              <p className="text-sm text-muted-foreground relative z-10">Rule-Only Trajectories</p>
              <p className="text-xs text-muted-foreground mt-2 relative z-10">(High congestion around obstacles)</p>
            </div>
            <div className="bg-secondary/30 rounded-lg aspect-square border border-border/50 flex flex-col items-center justify-center relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-radial from-emerald-500/20 via-transparent to-transparent opacity-50"></div>
              <p className="text-sm text-muted-foreground relative z-10">Hybrid Policy Trajectories</p>
              <p className="text-xs text-muted-foreground mt-2 relative z-10">(Smooth avoidance, direct paths)</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
