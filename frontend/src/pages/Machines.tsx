import React, { useEffect, useState } from 'react';
import { Machine } from '../types';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { Activity, Thermometer, Zap, Gauge } from 'lucide-react';

interface MachinesProps {
  machines: Record<string, Machine>;
}

export const Machines: React.FC<MachinesProps> = ({ machines }) => {
  const [selectedId, setSelectedId] = useState<string>('cutting');
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const activeMachine = machines[selectedId];

  useEffect(() => {
    const fetchHistory = async () => {
      setLoadingHistory(true);
      try {
        const res = await fetch(`http://localhost:8000/api/machines/${selectedId}/history?limit=30`);
        const data = await res.json();
        // Format timestamps for chart labels
        const formatted = data.map((h: any) => ({
          ...h,
          time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        }));
        setHistoryData(formatted);
      } catch (err) {
        console.error("Error fetching machine history:", err);
      } finally {
        setLoadingHistory(false);
      }
    };
    fetchHistory();
    // Set up polling for history data every 5 seconds to keep chart updated
    const interval = setInterval(fetchHistory, 5000);
    return () => clearInterval(interval);
  }, [selectedId]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 font-mono">
      {/* Machine sidebar selection list */}
      <div className="lg:col-span-1 space-y-3">
        <h3 className="text-xs uppercase text-slate-500 font-bold tracking-wider mb-2">Select Unit</h3>
        {Object.entries(machines).map(([id, m]) => (
          <button
            key={id}
            onClick={() => setSelectedId(id)}
            className={`w-full text-left p-4 rounded-xl border flex items-center justify-between transition-all ${
              selectedId === id 
                ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-200' 
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="text-xs font-bold font-sans text-slate-200">{m.name}</div>
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 mt-1 block">
                {m.status}
              </span>
            </div>
            
            <span className={`w-2.5 h-2.5 rounded-full ${
              m.status === 'Normal' ? 'bg-emerald-500' : (m.status === 'Degraded' ? 'bg-amber-500' : 'bg-red-500')
            }`}></span>
          </button>
        ))}
      </div>

      {/* Detail panel */}
      {activeMachine && (
        <div className="lg:col-span-3 space-y-6">
          {/* Machine summary card */}
          <div className="glass-panel p-6 rounded-xl border border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="p-4 bg-slate-900/50 border border-slate-800/80 rounded-lg">
              <span className="text-[10px] text-slate-500 uppercase block mb-1">Temperature</span>
              <div className="flex items-center space-x-1.5 text-slate-100">
                <Thermometer className="w-4 h-4 text-red-400" />
                <span className="text-lg font-bold text-font-orbitron">{activeMachine.temperature.toFixed(1)} °C</span>
              </div>
            </div>

            <div className="p-4 bg-slate-900/50 border border-slate-800/80 rounded-lg">
              <span className="text-[10px] text-slate-500 uppercase block mb-1">Vibration</span>
              <div className="flex items-center space-x-1.5 text-slate-100">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span className="text-lg font-bold text-font-orbitron">{activeMachine.vibration.toFixed(2)} mm/s</span>
              </div>
            </div>

            <div className="p-4 bg-slate-900/50 border border-slate-800/80 rounded-lg">
              <span className="text-[10px] text-slate-500 uppercase block mb-1">Power Consumption</span>
              <div className="flex items-center space-x-1.5 text-slate-100">
                <Zap className="w-4 h-4 text-amber-400" />
                <span className="text-lg font-bold text-font-orbitron">{activeMachine.power_consumption.toFixed(2)} kW</span>
              </div>
            </div>

            <div className="p-4 bg-slate-900/50 border border-slate-800/80 rounded-lg">
              <span className="text-[10px] text-slate-500 uppercase block mb-1">Health Index</span>
              <div className="flex items-center space-x-1.5 text-slate-100">
                <Gauge className="w-4 h-4 text-emerald-400" />
                <span className="text-lg font-bold text-font-orbitron">{activeMachine.health.toFixed(1)}%</span>
              </div>
            </div>
          </div>

          {/* Charts container */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Temperature History Chart */}
            <div className="glass-panel p-6 rounded-xl border border-slate-800 h-[300px]">
              <h4 className="text-xs uppercase text-slate-400 font-bold mb-4">Temperature Stream</h4>
              {loadingHistory && historyData.length === 0 ? (
                <div className="flex h-48 items-center justify-center text-slate-500">LOADING STREAM...</div>
              ) : (
                <ResponsiveContainer width="100%" height="80%">
                  <LineChart data={historyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" stroke="#475569" fontSize={8} />
                    <YAxis stroke="#475569" fontSize={8} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b' }} />
                    <Line type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={1.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Vibration History Chart */}
            <div className="glass-panel p-6 rounded-xl border border-slate-800 h-[300px]">
              <h4 className="text-xs uppercase text-slate-400 font-bold mb-4">Vibration Stream (Spectral)</h4>
              {loadingHistory && historyData.length === 0 ? (
                <div className="flex h-48 items-center justify-center text-slate-500">LOADING STREAM...</div>
              ) : (
                <ResponsiveContainer width="100%" height="80%">
                  <LineChart data={historyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" stroke="#475569" fontSize={8} />
                    <YAxis stroke="#475569" fontSize={8} domain={['auto', 'auto']} />
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b' }} />
                    <Line type="monotone" dataKey="vibration" stroke="#06b6d4" strokeWidth={1.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
