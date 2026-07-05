import React, { useState } from 'react';
import { 
  Flame, Zap, AlertTriangle, PackageOpen, Thermometer, 
  TrendingUp, WifiOff, Users, RotateCcw, ShieldCheck 
} from 'lucide-react';

interface ControlPanelProps {
  onInject: () => void;
  activeOverrides: string[];
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
  onInject, activeOverrides 
}) => {
  const [loading, setLoading] = useState<string | null>(null);

  const injectEvents = [
    { type: 'machine_overheating', label: 'Overheat Machine C', icon: Thermometer, machine_id: 'welding', color: 'hover:border-red-500 hover:bg-red-950/20 text-red-400' },
    { type: 'bearing_failure', label: 'Bearing Failure B', icon: AlertTriangle, machine_id: 'drilling', color: 'hover:border-red-500 hover:bg-red-950/20 text-red-400' },
    { type: 'power_outage', label: 'Power Outage', icon: Zap, color: 'hover:border-amber-500 hover:bg-amber-950/20 text-amber-400' },
    { type: 'inventory_shortage', label: 'Inventory Shortage', icon: PackageOpen, color: 'hover:border-amber-500 hover:bg-amber-950/20 text-amber-400' },
    { type: 'worker_shortage', label: 'Worker Shortage', icon: Users, color: 'hover:border-amber-500 hover:bg-amber-950/20 text-amber-400' },
    { type: 'demand_spike', label: 'Demand Spike (+30%)', icon: TrendingUp, color: 'hover:border-cyan-500 hover:bg-cyan-950/20 text-cyan-400' },
    { type: 'gas_leakage', label: 'Gas Leak Alert', icon: Flame, color: 'hover:border-red-500 hover:bg-red-950/20 text-red-400' },
    { type: 'sensor_failure', label: 'Sensor Malfunction', icon: WifiOff, machine_id: 'cutting', color: 'hover:border-slate-500 hover:bg-slate-900 text-slate-400' },
  ];

  const handleInject = async (type: string, machineId?: string) => {
    setLoading(type);
    try {
      await fetch('http://localhost:8000/api/simulation/inject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, machine_id: machineId })
      });
      onInject();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(null);
    }
  };

  const handleResolve = async () => {
    setLoading('resolve');
    try {
      await fetch('http://localhost:8000/api/simulation/resolve', {
        method: 'POST'
      });
      onInject();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="glass-panel p-6 rounded-xl border border-slate-800 font-mono">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2 text-cyan-400">
          <AlertTriangle className="w-5 h-5" />
          <h2 className="text-sm font-bold uppercase tracking-wider">Simulation Control Room</h2>
        </div>
        
        {activeOverrides.length > 0 && (
          <span className="text-[10px] text-red-400 animate-pulse border border-red-500/20 px-2 py-0.5 rounded bg-red-950/40">
            {activeOverrides.length} FAULT OVERRIDES ACTIVE
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {injectEvents.map((evt, idx) => {
          const Icon = evt.icon;
          const isTriggered = activeOverrides.includes(evt.type);
          
          return (
            <button
              key={idx}
              disabled={loading !== null}
              onClick={() => handleInject(evt.type, evt.machine_id)}
              className={`flex flex-col items-center justify-center p-4 rounded-lg border text-center transition-all ${
                isTriggered 
                  ? 'bg-red-950/40 border-red-500 text-red-200 shadow-glow-red animate-pulse' 
                  : `bg-slate-900/60 border-slate-800 ${evt.color}`
              }`}
            >
              <Icon className="w-6 h-6 mb-2" />
              <span className="text-[10px] font-bold uppercase tracking-wide leading-tight">
                {evt.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 border-t border-slate-800/80 pt-6 flex justify-end">
        <button
          disabled={loading !== null || activeOverrides.length === 0}
          onClick={handleResolve}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-900 disabled:text-slate-600 disabled:border-slate-800 text-slate-950 font-bold px-6 py-3 rounded-lg text-xs flex items-center space-x-2 border border-emerald-500/20 transition-all shadow-glow-emerald/10"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="font-bold uppercase tracking-wider">CLEAR ALL & REPAIR SYSTEM</span>
        </button>
      </div>
    </div>
  );
};
