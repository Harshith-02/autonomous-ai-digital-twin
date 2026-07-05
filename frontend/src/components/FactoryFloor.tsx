import React, { useState } from 'react';
import { Machine } from '../types';
import { Flame, Activity, Zap, ShieldAlert, Cpu } from 'lucide-react';

interface FactoryFloorProps {
  machines: Record<string, Machine>;
}

export const FactoryFloor: React.FC<FactoryFloorProps> = ({ machines }) => {
  const [hoveredMachine, setHoveredMachine] = useState<string | null>(null);

  // Machine SVG coordinates (Isometric style coordinates)
  // [X, Y] locations on the canvas
  const nodePositions: Record<string, { x: number; y: number; name: string }> = {
    warehouse: { x: 120, y: 150, name: 'Warehouse' },
    cutting: { x: 260, y: 200, name: 'Cutting (A)' },
    drilling: { x: 400, y: 250, name: 'Drilling (B)' },
    welding: { x: 540, y: 300, name: 'Welding (C)' },
    painting: { x: 680, y: 350, name: 'Painting (D)' },
    packaging: { x: 820, y: 400, name: 'Packaging (E)' },
    quality: { x: 960, y: 450, name: 'Quality' },
    dock: { x: 1100, y: 500, name: 'Loading Dock' },
  };

  const getMachineColor = (status: string) => {
    switch (status) {
      case 'Normal':
        return {
          fill: 'rgba(16, 185, 129, 0.15)',
          stroke: '#10b981',
          shadow: 'rgba(16, 185, 129, 0.35)'
        };
      case 'Degraded':
        return {
          fill: 'rgba(245, 158, 11, 0.15)',
          stroke: '#f59e0b',
          shadow: 'rgba(245, 158, 11, 0.35)'
        };
      case 'Failed':
        return {
          fill: 'rgba(239, 68, 68, 0.2)',
          stroke: '#ef4444',
          shadow: 'rgba(239, 68, 68, 0.6)'
        };
      case 'Offline':
      default:
        return {
          fill: 'rgba(100, 116, 139, 0.1)',
          stroke: '#64748b',
          shadow: 'rgba(100, 116, 139, 0.1)'
        };
    }
  };

  return (
    <div className="relative w-full overflow-hidden bg-slate-950 border border-slate-800 rounded-xl p-4 min-h-[550px] flex items-center justify-center">
      {/* Absolute Header Overlay */}
      <div className="absolute top-4 left-4 font-mono z-10 flex flex-col">
        <span className="text-xs uppercase text-slate-500 tracking-wider">Visual Digital Twin</span>
        <span className="text-lg font-bold text-slate-100 font-sans tracking-wide">Plant floor layout</span>
      </div>

      <div className="absolute top-4 right-4 z-10 font-mono text-[10px] space-y-1">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full border border-emerald-400/20"></span>
          <span className="text-slate-400">NORMAL</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 bg-amber-500 rounded-full border border-amber-400/20 animate-pulse"></span>
          <span className="text-slate-400">DEGRADED / WARN</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 bg-red-500 rounded-full border border-red-400/20 animate-ping"></span>
          <span className="text-slate-400">CRITICAL FAILURE</span>
        </div>
      </div>

      {/* SVG Canvas */}
      <svg 
        viewBox="0 0 1250 650" 
        className="w-full h-full max-w-[1250px] select-none"
      >
        {/* Grids */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(30, 41, 59, 0.3)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Conveyor Belt Connections (Flow Paths) */}
        {/* Draw main line connecting nodes sequentially */}
        <path
          d={`M ${nodePositions.warehouse.x} ${nodePositions.warehouse.y} 
             L ${nodePositions.cutting.x} ${nodePositions.cutting.y} 
             L ${nodePositions.drilling.x} ${nodePositions.drilling.y} 
             L ${nodePositions.welding.x} ${nodePositions.welding.y} 
             L ${nodePositions.painting.x} ${nodePositions.painting.y} 
             L ${nodePositions.packaging.x} ${nodePositions.packaging.y} 
             L ${nodePositions.quality.x} ${nodePositions.quality.y} 
             L ${nodePositions.dock.x} ${nodePositions.dock.y}`}
          fill="none"
          stroke="#1e293b"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Dynamic conveyor belt animation (glowing flows) */}
        <path
          d={`M ${nodePositions.warehouse.x} ${nodePositions.warehouse.y} 
             L ${nodePositions.cutting.x} ${nodePositions.cutting.y} 
             L ${nodePositions.drilling.x} ${nodePositions.drilling.y} 
             L ${nodePositions.welding.x} ${nodePositions.welding.y} 
             L ${nodePositions.painting.x} ${nodePositions.painting.y} 
             L ${nodePositions.packaging.x} ${nodePositions.packaging.y} 
             L ${nodePositions.quality.x} ${nodePositions.quality.y} 
             L ${nodePositions.dock.x} ${nodePositions.dock.y}`}
          fill="none"
          stroke="rgba(6, 182, 212, 0.4)"
          strokeWidth="4"
          strokeLinecap="round"
          className="animate-conveyor"
        />

        {/* Render Nodes */}
        {Object.entries(nodePositions).map(([id, pos]) => {
          // If the element is a machine, check its live status
          const machineData = machines[id];
          const status = machineData ? machineData.status : 'Normal';
          const colorset = getMachineColor(status);
          const isHovered = hoveredMachine === id;

          return (
            <g 
              key={id}
              transform={`translate(${pos.x}, ${pos.y})`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredMachine(id)}
              onMouseLeave={() => setHoveredMachine(null)}
            >
              {/* Isometric Block Base (Diamond representation) */}
              <polygon
                points="0,-40 70,-5 0,30 -70,-5"
                fill={colorset.fill}
                stroke={colorset.stroke}
                strokeWidth={isHovered ? 2.5 : 1.5}
                style={{
                  filter: `drop-shadow(0px 0px 8px ${colorset.shadow})`,
                  transition: 'all 0.3s ease'
                }}
              />
              
              {/* Upper Structure */}
              <polygon
                points="0,-50 40,-30 0,-10 -40,-30"
                fill="rgba(15, 23, 42, 0.85)"
                stroke={colorset.stroke}
                strokeWidth="1"
              />
              
              {/* Core Cylinder / Tool representation */}
              {id !== 'warehouse' && id !== 'dock' && (
                <line 
                  x1="0" y1="-30" x2="0" y2="0" 
                  stroke={colorset.stroke} 
                  strokeWidth="4" 
                  className={status === 'Normal' ? 'animate-bounce' : ''} 
                />
              )}

              {/* Text Label */}
              <text
                y="45"
                textAnchor="middle"
                className="fill-slate-300 font-mono text-[10px] uppercase font-bold tracking-wider"
              >
                {pos.name}
              </text>

              {/* Status Mini badge */}
              {machineData && (
                <text
                  y="58"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    status === 'Normal' ? 'fill-emerald-400' : (status === 'Degraded' ? 'fill-amber-400' : 'fill-red-400')
                  }`}
                >
                  {status}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Hover Info Tooltip Panel */}
      {hoveredMachine && machines[hoveredMachine] && (
        <div 
          className="absolute bottom-6 left-6 w-72 glass-panel-glow p-4 rounded-lg z-20 transition-all font-mono"
          style={{ animation: 'fadeIn 0.2s ease-out' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold text-slate-100">{machines[hoveredMachine].name}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
              machines[hoveredMachine].status === 'Normal' ? 'bg-emerald-950 text-emerald-400' : (machines[hoveredMachine].status === 'Degraded' ? 'bg-amber-950 text-amber-400' : 'bg-red-950 text-red-400')
            }`}>
              {machines[hoveredMachine].status}
            </span>
          </div>

          <div className="space-y-1 text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Temperature:</span>
              <span className="text-slate-200">{machines[hoveredMachine].temperature.toFixed(1)} °C</span>
            </div>
            <div className="flex justify-between">
              <span>RPM:</span>
              <span className="text-slate-200">{machines[hoveredMachine].rpm.toFixed(0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Vibration:</span>
              <span className="text-slate-200">{machines[hoveredMachine].vibration.toFixed(2)} mm/s</span>
            </div>
            <div className="flex justify-between">
              <span>Efficiency:</span>
              <span className="text-slate-200">{machines[hoveredMachine].efficiency.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span>Machinery Health:</span>
              <span className={`font-bold ${
                machines[hoveredMachine].health > 70 ? 'text-emerald-400' : (machines[hoveredMachine].health > 40 ? 'text-amber-400' : 'text-red-400')
              }`}>{machines[hoveredMachine].health.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between border-t border-slate-800/80 pt-1 mt-1 text-[10px]">
              <span>Maint. State:</span>
              <span className="text-cyan-400">{machines[hoveredMachine].maintenance_status}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
