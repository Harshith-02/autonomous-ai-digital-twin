import React from 'react';
import { Machine } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Gauge, AlertCircle, BarChart3 } from 'lucide-react';

interface ProductionProps {
  machines: Record<string, Machine>;
}

export const Production: React.FC<ProductionProps> = ({ machines }) => {
  const machineList = Object.values(machines);

  // Map machine parameters to a dataset for throughput/efficiency
  const chartData = machineList.map((m) => ({
    name: (m.id || 'unknown').toUpperCase(),
    Efficiency: m.efficiency,
    Output: m.production_count
  }));

  // Identify bottlenecks
  const lowEfficiencyMachines = machineList.filter(m => m.efficiency < 90 || m.status === 'Failed');

  return (
    <div className="space-y-6 font-mono">
      {/* Bottlenecks overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 mb-4">
              <Gauge className="w-5 h-5" />
              <h2 className="text-sm font-bold uppercase tracking-wider">Line Balance</h2>
            </div>
            
            <div className="space-y-4 text-xs text-slate-400">
              <p className="font-sans leading-relaxed">
                Audits machine coordination ratios. Conveyor speeds must match downstream station capacities.
              </p>
              
              <div className="border-t border-slate-800 pt-3">
                <span className="text-[10px] text-slate-500 uppercase block mb-1">Critical Stations:</span>
                <span className="text-slate-200">Robotic Welding (C) represents a single process sequence limit.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottlenecks notifications */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-xl border border-slate-800">
          <div className="flex items-center space-x-2 text-slate-300 mb-4 border-b border-slate-800 pb-3">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            <span className="text-xs uppercase tracking-wider font-bold">Throughput Bottlenecks</span>
          </div>

          <div className="space-y-3 text-xs">
            {lowEfficiencyMachines.length > 0 ? (
              lowEfficiencyMachines.map((m) => (
                <div key={m.id} className="p-3 bg-amber-950/20 border border-amber-500/20 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="font-bold text-amber-300 uppercase">{m.name}</span>
                    <p className="font-sans text-[11px] text-slate-400 mt-1">
                      {m.status === 'Failed' 
                        ? 'Machine is currently OFFLINE/FAILED, blocking conveyor queues.' 
                        : `Process efficiency dropped to ${m.efficiency.toFixed(1)}%. Throttling downstream assembly.`}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-amber-400">{m.efficiency.toFixed(0)}% EFF</span>
                </div>
              ))
            ) : (
              <p className="text-slate-500 font-sans text-center py-6 uppercase tracking-wider text-[10px]">
                No operational bottlenecks detected. Conveyors balanced.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Production Chart */}
      <div className="glass-panel p-6 rounded-xl border border-slate-800 h-[350px]">
        <div className="flex items-center space-x-2 text-slate-300 mb-6">
          <BarChart3 className="w-4.5 h-4.5 text-purple-400" />
          <span className="text-xs uppercase tracking-wider font-bold">Efficiency Comparison per Station</span>
        </div>

        <ResponsiveContainer width="100%" height="80%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="name" stroke="#475569" fontSize={8} />
            <YAxis stroke="#475569" fontSize={8} />
            <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b' }} />
            <Bar dataKey="Efficiency" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
