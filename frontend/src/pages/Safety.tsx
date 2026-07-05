import React from 'react';
import { Machine, Incident } from '../types';
import { 
  ShieldAlert, Flame, AlertCircle, Sparkles 
} from 'lucide-react';

interface SafetyProps {
  machines: Record<string, Machine>;
  incidents: Incident[];
  activeOverrides: string[];
}

export const Safety: React.FC<SafetyProps> = ({ 
  machines, incidents, activeOverrides 
}) => {
  const machineList = Object.values(machines);
  const gasLeak = activeOverrides.includes('gas_leakage');
  const fireRisk = activeOverrides.includes('machine_overheating') || activeOverrides.includes('gas_leakage');

  // Compute thermal warnings
  const overheated = machineList.filter(m => m.temperature > 85 && m.id !== 'welding');

  return (
    <div className="space-y-6 font-mono">
      {/* Alarm status panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gas leak alert */}
        <div className={`p-6 rounded-xl border ${
          gasLeak 
            ? 'bg-red-950/20 border-red-500 shadow-glow-red animate-pulse text-red-300' 
            : 'glass-panel border-slate-800 text-slate-400'
        } h-[180px] flex flex-col justify-between`}>
          <div>
            <div className="flex items-center space-x-2">
              <Flame className="w-5 h-5" />
              <span className="text-xs uppercase tracking-wider font-bold">Gas Leaks</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase mt-1">ATMOSPHERIC AUDIT</p>
          </div>
          <div>
            {gasLeak ? (
              <span className="text-sm font-bold text-red-400">CRITICAL SHIELD GAS DETECTED</span>
            ) : (
              <span className="text-sm font-bold text-emerald-400">ATMOSPHERE SAFE (0.0 ppm)</span>
            )}
          </div>
        </div>

        {/* Fire risk */}
        <div className={`p-6 rounded-xl border ${
          fireRisk 
            ? 'bg-red-950/20 border-red-500 shadow-glow-red animate-pulse text-red-300' 
            : 'glass-panel border-slate-800 text-slate-400'
        } h-[180px] flex flex-col justify-between`}>
          <div>
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5" />
              <span className="text-xs uppercase tracking-wider font-bold">Fire Risk Score</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase mt-1">THERMAL FRICTION INDEX</p>
          </div>
          <div>
            {fireRisk ? (
              <span className="text-sm font-bold text-red-400">HIGH EXTREME RISK</span>
            ) : (
              <span className="text-sm font-bold text-emerald-400">LOW NOMINAL RISK</span>
            )}
          </div>
        </div>
      </div>

      {/* Safety Logs and Hazards Checklist */}
      <div className="glass-panel p-6 rounded-xl border border-slate-800">
        <h3 className="text-xs uppercase text-slate-300 font-bold mb-6 pb-3 border-b border-slate-800">
          Plant Safety Audit Logs
        </h3>

        <div className="space-y-4 text-xs">
          {overheated.map((m) => (
            <div key={m.id} className="p-3 bg-red-950/15 border border-red-500/20 rounded-lg flex items-center justify-between">
              <div>
                <span className="font-bold text-red-400 uppercase">Thermal Limit Overheat: {m.name}</span>
                <p className="font-sans text-[11px] text-slate-400 mt-1">
                  Temperature sensor exceeds critical threshold: {m.temperature.toFixed(1)}°C. Suppressants ready.
                </p>
              </div>
            </div>
          ))}

          {gasLeak && (
            <div className="p-3 bg-red-950/15 border border-red-500/20 rounded-lg">
              <span className="font-bold text-red-400 uppercase">Ambient Gas Leak Warning</span>
              <p className="font-sans text-[11px] text-slate-400 mt-1">
                Gas sensor logs ambient shield drop on Welding line. Evacuate local crane operators.
              </p>
            </div>
          )}

          {overheated.length === 0 && !gasLeak && (
            <p className="text-slate-500 font-sans text-center py-6 uppercase tracking-wider text-[10px]">
              No active safety hazards detected. Plant environment secure.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
