import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MonitorPlay, 
  Settings, 
  LineChart, 
  Cpu, 
  FileText, 
  Network 
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Home Dashboard', icon: <LayoutDashboard size={20} /> },
  { path: '/simulation', label: '2D Simulation', icon: <MonitorPlay size={20} /> },
  { path: '/policy', label: 'Policy Config', icon: <Settings size={20} /> },
  { path: '/training', label: 'Training Monitor', icon: <LineChart size={20} /> },
  { path: '/performance', label: 'Parallel Performance', icon: <Cpu size={20} /> },
  { path: '/report', label: 'Experiment Report', icon: <FileText size={20} /> },
  { path: '/architecture', label: 'System Architecture', icon: <Network size={20} /> },
];

export const Sidebar: React.FC = () => {
  return (
    <div className="w-64 bg-secondary text-secondary-foreground flex flex-col min-h-screen">
      <div className="p-6">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          MARL-ParallelSim
        </h1>
        <p className="text-xs text-muted-foreground mt-2">v1.0.0-beta</p>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-primary text-primary-foreground font-medium' 
                  : 'hover:bg-accent hover:text-accent-foreground text-muted-foreground'
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-border/50 text-xs text-muted-foreground/60 text-center">
        CUDA-Accelerated
        <br />
        Multi-Agent RL Platform
      </div>
    </div>
  );
};
