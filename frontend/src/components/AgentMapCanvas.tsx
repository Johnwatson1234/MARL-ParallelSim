import React, { useRef, useEffect } from 'react';
import { AgentState } from '../types';

interface AgentMapCanvasProps {
  agents: AgentState[];
  obstacles: { x: number; y: number; width: number; height: number }[];
  width: number;
  height: number;
  canvasWidth?: number;
  canvasHeight?: number;
}

export const AgentMapCanvas: React.FC<AgentMapCanvasProps> = ({ 
  agents, obstacles, width, height, canvasWidth = 800, canvasHeight = 800 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Calculate scale factors
    const scaleX = canvasWidth / width;
    const scaleY = canvasHeight / height;

    // Draw grid
    ctx.strokeStyle = '#334155'; // slate-700
    ctx.lineWidth = 0.5;
    const gridSize = 10;
    for (let i = 0; i <= width; i += gridSize) {
      ctx.beginPath();
      ctx.moveTo(i * scaleX, 0);
      ctx.lineTo(i * scaleX, canvasHeight);
      ctx.stroke();
    }
    for (let i = 0; i <= height; i += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, i * scaleY);
      ctx.lineTo(canvasWidth, i * scaleY);
      ctx.stroke();
    }

    // Draw obstacles
    ctx.fillStyle = '#64748b'; // slate-500
    obstacles.forEach(obs => {
      ctx.fillRect(obs.x * scaleX, obs.y * scaleY, obs.width * scaleX, obs.height * scaleY);
    });

    // Draw targets (faint)
    agents.forEach(agent => {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.2)'; // emerald-500 with opacity
      ctx.beginPath();
      ctx.arc(agent.targetX * scaleX, agent.targetY * scaleY, 4, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Draw agents
    agents.forEach(agent => {
      // Body
      ctx.fillStyle = agent.collided ? '#ef4444' : '#3b82f6'; // red-500 or blue-500
      ctx.beginPath();
      ctx.arc(agent.x * scaleX, agent.y * scaleY, 6, 0, 2 * Math.PI);
      ctx.fill();

      // Outline
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw line to target (very faint)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(agent.x * scaleX, agent.y * scaleY);
      ctx.lineTo(agent.targetX * scaleX, agent.targetY * scaleY);
      ctx.stroke();
    });

  }, [agents, obstacles, width, height, canvasWidth, canvasHeight]);

  return (
    <canvas 
      ref={canvasRef} 
      width={canvasWidth} 
      height={canvasHeight} 
      className="bg-slate-900 border border-slate-700 rounded-lg shadow-inner max-w-full"
    />
  );
};
