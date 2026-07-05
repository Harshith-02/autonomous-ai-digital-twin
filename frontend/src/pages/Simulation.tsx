import React, { useState } from 'react';
import { ControlPanel } from '../components/ControlPanel';
import { 
  Play, HelpCircle, Activity, TrendingUp, AlertTriangle, TrendingDown 
} from 'lucide-react';
import { WhatIfResponse } from '../types';

interface SimulationProps {
  onInject: () => void;
  activeOverrides: string[];
}

export const Simulation: React.FC<SimulationProps> = ({ 
  onInject, activeOverrides 
}) => {
  const [scenarioType, setScenarioType] = useState('machine_failure');
  const [targetMachine, setTargetMachine] = useState('welding');
  const [modifier, setModifier] = useState(1.5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WhatIfResponse | null>(null);

  const handleRunWhatIf = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('http://localhost:8000/api/agents/whatif', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario_type: scenarioType,
          target_machine: scenarioType === 'machine_failure' ? targetMachine : null,
          modifier: parseFloat(modifier.toString())
        })
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-mono">
      {/* Real-time fault overrides control */}
      <ControlPanel onInject={onInject} activeOverrides={activeOverrides} />

      {/* What-If Scenario sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scenario Config sandbox (Left 1 column) */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="flex items-center space-x-2 text-purple-400 mb-4">
              <HelpCircle className="w-5 h-5" />
              <h3 className="text-xs uppercase tracking-wider font-bold">What-If projection sandbox</h3>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] text-slate-500 uppercase block mb-1">Scenario Template</label>
                <select
                  value={scenarioType}
                  onChange={(e) => setScenarioType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs focus:outline-none focus:border-cyan-500 text-slate-200"
                >
                  <option value="machine_failure">Machine Failure</option>
                  <option value="demand_increase">Demand Spike</option>
                  <option value="energy_surge">Energy Surge</option>
                  <option value="worker_shortage">Worker Shortage</option>
                </select>
              </div>

              {scenarioType === 'machine_failure' && (
                <div>
                  <label className="text-[10px] text-slate-500 uppercase block mb-1">Target Station</label>
                  <select
                    value={targetMachine}
                    onChange={(e) => setTargetMachine(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs focus:outline-none focus:border-cyan-500 text-slate-200"
                  >
                    <option value="cutting">Machine A - Cutting</option>
                    <option value="drilling">Machine B - Drilling</option>
                    <option value="welding">Machine C - Welding</option>
                    <option value="painting">Machine D - Painting</option>
                    <option value="packaging">Machine E - Packaging</option>
                  </select>
                </div>
              )}

              {scenarioType !== 'machine_failure' && (
                <div>
                  <label className="text-[10px] text-slate-500 uppercase block mb-1">
                    Value Modifier: {scenarioType === 'demand_increase' ? `+${Math.round((modifier - 1) * 100)}%` : `${modifier.toFixed(1)}x`}
                  </label>
                  <input
                    type="range"
                    min="1.1"
                    max="3.0"
                    step="0.1"
                    value={modifier}
                    onChange={(e) => setModifier(parseFloat(e.target.value))}
                    className="w-full accent-cyan-500 bg-slate-800 h-1 rounded"
                  />
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleRunWhatIf}
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold px-4 py-3 rounded-lg text-xs flex items-center justify-center space-x-2 transition-all shadow-glow-purple/20 mt-6"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span className="font-bold uppercase tracking-wider">RUN SCENARIO SIMULATION</span>
          </button>
        </div>

        {/* Projection results (Right 2 columns) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 text-slate-300 mb-4 pb-3 border-b border-slate-800">
              <Activity className="w-4.5 h-4.5 text-cyan-400" />
              <span className="text-xs uppercase tracking-wider font-bold">Estimated Operational Impact</span>
            </div>

            {loading ? (
              <div className="flex h-48 items-center justify-center text-slate-500 uppercase tracking-widest text-xs animate-pulse">
                SIMULATION AGENT CALCULATING FORECASTS...
              </div>
            ) : result ? (
              <div className="space-y-6" style={{ animation: 'fadeIn 0.3s ease-out' }}>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-lg">
                    <span className="text-[9px] text-slate-500 block uppercase mb-1">Production Loss</span>
                    <span className="text-lg font-bold text-red-400 text-font-orbitron">{result.production_loss}%</span>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-lg">
                    <span className="text-[9px] text-slate-500 block uppercase mb-1">Cost Spike</span>
                    <span className="text-lg font-bold text-amber-400 text-font-orbitron">+{result.cost_increase}%</span>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-lg">
                    <span className="text-[9px] text-slate-500 block uppercase mb-1">Delivery Delay</span>
                    <span className="text-lg font-bold text-slate-200 text-font-orbitron">{result.delivery_delays} hrs</span>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-lg">
                    <span className="text-[9px] text-slate-500 block uppercase mb-1">Worker Util</span>
                    <span className="text-lg font-bold text-cyan-400 text-font-orbitron">{result.worker_utilization}%</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">Simulation Agent Insights:</span>
                  <div className="space-y-2 text-xs">
                    {result.insights.map((ins, idx) => (
                      <p key={idx} className="p-2 bg-slate-900 border border-slate-800/50 rounded text-slate-300 font-sans leading-relaxed">
                        • {ins}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center h-48 space-y-2 text-slate-500">
                <HelpCircle className="w-8 h-8 text-slate-700" />
                <span className="text-[10px] uppercase">Awaiting Sandbox Injection Settings</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
