import React from 'react';
import { Machine, Warehouse, Incident } from '../types';
import { FactoryFloor } from '../components/FactoryFloor';
import { 
  ShieldAlert, Activity, Heart, Zap, Play, CheckCircle2 
} from 'lucide-react';

interface OverviewProps {
  machines: Record<string, Machine>;
  warehouse: Warehouse;
  incidents: Incident[];
  activeOverrides: string[];
}

export const Overview: React.FC<OverviewProps> = ({ 
  machines, warehouse, incidents, activeOverrides 
}) => {
  // Compute metrics
  const machineList = Object.values(machines);
  const totalPower = machineList.reduce((acc, m) => acc + m.power_consumption, 0);
  const avgHealth = machineList.length 
    ? machineList.reduce((acc, m) => acc + m.health, 0) / machineList.length 
    : 100.0;
  const avgEfficiency = machineList.length 
    ? machineList.reduce((acc, m) => acc + m.efficiency, 0) / machineList.length 
    : 100.0;
  const totalProduction = machineList.reduce((acc, m) => acc + m.production_count, 0);
  
  const activeIncidents = incidents.filter(i => !i.resolved);
  const activeAlarmsCount = activeIncidents.length;

  let riskScore = 12.0; // nominal base
  if (activeAlarmsCount > 0) {
    riskScore += Math.min(88.0, activeAlarmsCount * 15.0 + (100.0 - avgHealth) * 0.5);
  } else {
    riskScore += Math.min(30.0, (100.0 - avgHealth) * 0.3);
  }
  riskScore = Math.round(riskScore);

  const kpis = [
    { name: 'Operational Risk', value: `${riskScore}/100`, icon: ShieldAlert, color: riskScore > 50 ? 'text-red-400' : (riskScore > 25 ? 'text-amber-400' : 'text-emerald-400'), glow: riskScore > 50 ? 'shadow-glow-red/10' : 'shadow-glow-emerald/10' },
    { name: 'Average Machinery Health', value: `${avgHealth.toFixed(1)}%`, icon: Heart, color: avgHealth > 80 ? 'text-emerald-400' : 'text-amber-400', glow: 'shadow-glow-emerald/10' },
    { name: 'Total Power Draw', value: `${totalPower.toFixed(1)} kW`, icon: Zap, color: 'text-cyan-400', glow: 'shadow-glow-cyan/10' },
    { name: 'Cumulative Production', value: `${totalProduction.toLocaleString()} units`, icon: Activity, color: 'text-purple-400', glow: 'shadow-glow-purple/10' }
  ];

  return (
    <div className="space-y-6 font-mono">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className={`glass-panel p-6 rounded-xl border border-slate-800 flex items-center justify-between ${kpi.glow}`}>
              <div>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
                  {kpi.name}
                </span>
                <span className={`text-xl font-bold text-font-orbitron tracking-wide ${kpi.color}`}>
                  {kpi.value}
                </span>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <Icon className={`w-5 h-5 ${kpi.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main floor & alert widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Factory Floor isometric canvas (Left 2 columns) */}
        <div className="lg:col-span-2">
          <FactoryFloor machines={machines} />
        </div>

        {/* Live Alerts panel (Right 1 column) */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col h-full max-h-[550px]">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-xs uppercase text-slate-400 font-bold tracking-wider">Live Incident Alerts</h3>
            {activeAlarmsCount > 0 ? (
              <span className="text-[9px] bg-red-950/60 text-red-400 border border-red-500/20 px-2 py-0.5 rounded animate-pulse">
                {activeAlarmsCount} ACTIVE
              </span>
            ) : (
              <span className="text-[9px] bg-emerald-950/60 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                SECURE
              </span>
            )}
          </div>

          {/* Alarm feed */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 text-xs">
            {activeIncidents.length > 0 ? (
              activeIncidents.map((inc) => (
                <div 
                  key={inc.id} 
                  className={`p-3 rounded border ${
                    inc.severity === 'Critical' 
                      ? 'bg-red-950/20 border-red-500/40 text-red-300' 
                      : 'bg-amber-950/20 border-amber-500/40 text-amber-300'
                  }`}
                >
                  <div className="flex justify-between items-center text-[9px] font-bold mb-1">
                    <span className="uppercase">{inc.type.replace('_', ' ')}</span>
                    <span className="text-slate-500">{new Date(inc.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="font-sans text-[11px] text-slate-300 leading-normal">{inc.description}</p>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center text-center h-48 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                <span className="text-[10px] text-slate-500 uppercase">NO ANOMALIES DETECTED</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
