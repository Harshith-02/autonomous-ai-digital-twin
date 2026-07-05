import React from 'react';
import { Machine } from '../types';
import { 
  Wrench, Activity, Clock, ShieldAlert 
} from 'lucide-react';

interface MaintenanceProps {
  machines: Record<string, Machine>;
}

export const Maintenance: React.FC<MaintenanceProps> = ({ machines }) => {
  const machineList = Object.values(machines);

  const getHealthBadge = (health: number) => {
    if (health > 75) return 'bg-emerald-950 text-emerald-400 border-emerald-500/20';
    if (health > 45) return 'bg-amber-950 text-amber-400 border-amber-500/20 animate-pulse';
    return 'bg-red-950 text-red-400 border-red-500/20 animate-bounce';
  };

  return (
    <div className="space-y-6 font-mono">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between h-[180px]">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 mb-2">
              <Wrench className="w-5 h-5" />
              <span className="text-xs uppercase tracking-wider font-bold">Predictive Maintenance</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase">Remaining Useful Life (RUL)</p>
          </div>
          <p className="font-sans text-xs text-slate-400">
            Uses historical hours, thermal stress, and spectral vibrations to project MTTR and bearing degradation.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between h-[180px]">
          <div>
            <div className="flex items-center space-x-2 text-amber-500 mb-2">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
              <span className="text-xs uppercase tracking-wider font-bold">Active Wear Warnings</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase">CLASSIFICATION LOG</p>
          </div>
          <div className="text-xs">
            <span className="text-slate-200">
              Units requiring service in 24 hrs: {machineList.filter(m => m.health < 65).length}
            </span>
          </div>
        </div>
      </div>

      {/* RUL and Health List */}
      <div className="glass-panel p-6 rounded-xl border border-slate-800">
        <h3 className="text-xs uppercase text-slate-300 font-bold mb-6 pb-3 border-b border-slate-800">
          Machinery Degradation Index
        </h3>

        <div className="space-y-4">
          {machineList.map((m) => {
            // Estimate RUL
            const rul = m.status === 'Failed' 
              ? 0.0 
              : (m.status === 'Degraded' ? Math.max(2, m.health * 0.8) : m.health * 2.5);
              
            return (
              <div key={m.id} className="p-4 bg-slate-950 border border-slate-800 rounded-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-xs">
                <div className="flex items-center space-x-4">
                  <span className={`w-3.5 h-3.5 rounded-full ${
                    m.status === 'Normal' ? 'bg-emerald-500' : (m.status === 'Degraded' ? 'bg-amber-500' : 'bg-red-500')
                  }`}></span>
                  <div>
                    <div className="font-bold text-slate-200 uppercase">{m.name}</div>
                    <span className="text-[9px] text-slate-500 mt-1 block uppercase">Hours Run: {m.operating_hours.toFixed(1)}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  {/* RUL block */}
                  <div className="text-center">
                    <span className="text-[10px] text-slate-500 block">EST. RUL</span>
                    <span className="text-xs font-bold text-slate-200">{rul.toFixed(1)} hrs</span>
                  </div>

                  {/* Failure Risk */}
                  <div className="text-center">
                    <span className="text-[10px] text-slate-500 block">FAILURE RISK</span>
                    <span className={`font-bold ${m.health < 60 ? 'text-red-400' : 'text-slate-400'}`}>
                      {m.health < 40 ? 'HIGH' : (m.health < 75 ? 'MEDIUM' : 'LOW')}
                    </span>
                  </div>

                  {/* Health index badge */}
                  <span className={`px-2 py-1 rounded text-[10px] font-bold border ${getHealthBadge(m.health)}`}>
                    HEALTH: {m.health.toFixed(1)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
