import React from 'react';
import { Machine } from '../types';
import { 
  Zap, AlertTriangle, TrendingDown, Clock 
} from 'lucide-react';

interface EnergyProps {
  machines: Record<string, Machine>;
}

export const Energy: React.FC<EnergyProps> = ({ machines }) => {
  const machineList = Object.values(machines);
  const totalPower = machineList.reduce((acc, m) => acc + m.power_consumption, 0);

  // Simple tariff lookup based on hour
  const currentHour = new Date().getHours();
  let tier = "Standard";
  let tariff = 0.12;
  
  if (10 <= currentHour && currentHour < 16) {
    tier = "Peak";
    tariff = 0.18;
  } else if (22 <= currentHour || currentHour < 6) {
    tier = "Off-Peak";
    tariff = 0.06;
  }

  const liveHourlyCost = totalPower * tariff;
  const heavyLoaderPower = machineList
    .filter(m => m.id === 'welding' || m.id === 'cutting')
    .reduce((acc, m) => acc + m.power_consumption, 0);
    
  // Projected savings if we shift heavy loaders to off-peak night shifts
  const projectedSavings = heavyLoaderPower * 6.0 * (0.16 - 0.06) * 30.0;

  const schedules = [
    { shift: 'Off-Peak Shift', hours: '22:00 - 06:00', rate: '$0.06/kWh', recommendation: 'Schedule massive Cutting and Welding load cycles.' },
    { shift: 'Standard Shift', hours: '06:00-10:00, 16:00-22:00', rate: '$0.12/kWh', recommendation: 'Run normal assembly flow; buffer parts.' },
    { shift: 'Peak Hours (AVOID)', hours: '10:00 - 16:00', rate: '$0.18/kWh', recommendation: 'Switch machines to Standby where possible. Throttling active.' }
  ];

  return (
    <div className="space-y-6 font-mono">
      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Cost rate card */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between h-[200px]">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 mb-2">
              <Zap className="w-5 h-5" />
              <span className="text-xs uppercase tracking-wider font-bold">Electricity Pricing</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase">CURRENT GRID TARIFF</p>
          </div>
          <div>
            <div className="text-3xl font-bold font-sans text-slate-200 text-font-orbitron">${tariff.toFixed(2)} <span className="text-xs text-slate-400">/ kWh</span></div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold mt-2 inline-block border ${
              tier === 'Peak' 
                ? 'bg-red-950 text-red-400 border-red-500/20' 
                : (tier === 'Off-Peak' ? 'bg-emerald-950 text-emerald-400 border-emerald-500/20' : 'bg-slate-900 text-slate-400 border-slate-800')
            }`}>
              {tier.toUpperCase()} TIER ACTIVE
            </span>
          </div>
        </div>

        {/* Live load cost card */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between h-[200px]">
          <div>
            <div className="flex items-center space-x-2 text-amber-500 mb-2">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-xs uppercase tracking-wider font-bold">Live Power Costs</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase">LIVE COST ACCUMULATION</p>
          </div>
          <div>
            <div className="text-3xl font-bold font-sans text-slate-200 text-font-orbitron">${liveHourlyCost.toFixed(2)} <span className="text-xs text-slate-400">/ hr</span></div>
            <span className="text-[10px] text-slate-500 mt-2 block">
              Aggregate draw: {totalPower.toFixed(1)} kW
            </span>
          </div>
        </div>

        {/* Energy Savings projection */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between h-[200px]">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 mb-2">
              <TrendingDown className="w-5 h-5" />
              <span className="text-xs uppercase tracking-wider font-bold">Rescheduling Payoff</span>
            </div>
            <p className="text-[10px] text-slate-500 uppercase">ESTIMATED MONTHLY SAVINGS</p>
          </div>
          <div>
            <div className="text-3xl font-bold font-sans text-emerald-400 text-font-orbitron">${projectedSavings.toFixed(2)}</div>
            <span className="text-[10px] text-slate-500 mt-2 block">
              Calculated on shifting {heavyLoaderPower.toFixed(0)} kW load off-peak.
            </span>
          </div>
        </div>
      </div>

      {/* Recommended schedule list */}
      <div className="glass-panel p-6 rounded-xl border border-slate-800">
        <div className="flex items-center space-x-2 text-slate-300 mb-4 pb-3 border-b border-slate-800">
          <Clock className="w-4.5 h-4.5 text-cyan-400" />
          <span className="text-xs uppercase tracking-wider font-bold">Shift load scheduling strategy</span>
        </div>

        <div className="space-y-4">
          {schedules.map((sch, idx) => (
            <div key={idx} className="p-4 bg-slate-950 border border-slate-800 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs gap-3">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-200 uppercase">{sch.shift}</span>
                  <span className="text-[10px] text-slate-500">({sch.hours})</span>
                </div>
                <p className="font-sans text-[11px] text-slate-400 mt-1">{sch.recommendation}</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-cyan-400">{sch.rate}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
