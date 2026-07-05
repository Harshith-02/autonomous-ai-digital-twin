import React, { useState } from 'react';
import { Send, Bot, Play, User, Terminal, CheckCircle2 } from 'lucide-react';
import { AgentDecision } from '../types';

interface ChatInterfaceProps {
  onAgentActive: (agentName: string | null) => void;
  onDecisionAdded: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  onAgentActive, onDecisionAdded 
}) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Streaming log states
  const [currentDecision, setCurrentDecision] = useState<AgentDecision | null>(null);
  const [streamedLogs, setStreamedLogs] = useState<any[]>([]);
  const [activeStepIndex, setActiveStepIndex] = useState(-1);

  const sampleQueries = [
    "Increase production by 20%.",
    "Reduce electricity costs.",
    "Which machine will fail next?",
    "Run a simulation if Machine C fails."
  ];

  const handleSubmit = async (goalText: string) => {
    if (!goalText.trim() || loading) return;
    setLoading(true);
    setCurrentDecision(null);
    setStreamedLogs([]);
    setActiveStepIndex(-1);
    onAgentActive("CEO Agent");

    try {
      const res = await fetch('http://localhost:8000/api/agents/goal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: goalText })
      });
      const data: AgentDecision = await res.json();
      
      setCurrentDecision(data);
      onDecisionAdded();
      
      // Simulate real-time streaming of agent execution steps
      let index = 0;
      const interval = setInterval(() => {
        if (index < data.reasoning_logs.length) {
          const log = data.reasoning_logs[index];
          setStreamedLogs(prev => [...prev, log]);
          setActiveStepIndex(index);
          onAgentActive(log.agent);
          index++;
        } else {
          clearInterval(interval);
          setLoading(false);
          onAgentActive(null);
        }
      }, 1500); // 1.5 seconds step delay for realistic agent collaboration
      
    } catch (err) {
      console.error(err);
      setLoading(false);
      onAgentActive(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono">
      {/* Left panel: Query input & active timeline */}
      <div className="lg:col-span-2 flex flex-col space-y-4">
        {/* Chat input box */}
        <div className="glass-panel p-6 rounded-xl border border-slate-800">
          <div className="flex items-center space-x-2 mb-4 text-cyan-400">
            <Bot className="w-5 h-5 shadow-glow-cyan" />
            <h2 className="text-sm font-bold uppercase tracking-wider">AI Operations Dispatch</h2>
          </div>
          
          <div className="flex space-x-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="E.g., Increase production by 20%, Optimize energy load..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-xs focus:outline-none focus:border-cyan-500 text-slate-100 transition-all"
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit(query)}
            />
            <button
              onClick={() => handleSubmit(query)}
              disabled={loading}
              className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 transition-all shadow-glow-cyan/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>DISPATCH</span>
            </button>
          </div>

          <div className="mt-4">
            <span className="text-[10px] text-slate-500 uppercase block mb-2">Preset Directives:</span>
            <div className="flex flex-wrap gap-2">
              {sampleQueries.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => { setQuery(q); handleSubmit(q); }}
                  disabled={loading}
                  className="bg-slate-900 hover:bg-slate-800 text-slate-300 px-3 py-1.5 rounded border border-slate-800 hover:border-slate-700 text-[10px] transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Streaming Logs Terminal */}
        {(loading || streamedLogs.length > 0) && (
          <div className="glass-panel p-6 rounded-xl border border-slate-800/80 bg-slate-950/80 flex-1 min-h-[300px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
                <div className="flex items-center space-x-2 text-xs text-slate-400">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <span>AGENT COGNITION LOGS</span>
                </div>
                {loading && (
                  <span className="text-[10px] text-cyan-400 animate-pulse">AGENTS DISCUSSING...</span>
                )}
              </div>

              {/* Steps console */}
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 text-xs">
                {streamedLogs.map((log, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3 rounded border transition-all ${
                      idx === activeStepIndex 
                        ? 'bg-cyan-950/30 border-cyan-500/40 text-cyan-300' 
                        : 'bg-slate-900/50 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="flex justify-between items-center text-[10px] mb-1 font-bold">
                      <span className="uppercase tracking-widest text-cyan-400">
                        {log.agent}
                      </span>
                      <span className="text-slate-600">{log.action}</span>
                    </div>
                    <p className="font-sans leading-relaxed text-slate-300">{log.message}</p>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Show final recomendation when done */}
            {!loading && currentDecision && (
              <div className="mt-6 p-4 bg-emerald-950/30 border border-emerald-500/30 rounded-lg" style={{ animation: 'fadeIn 0.4s ease-out' }}>
                <div className="flex items-center space-x-2 text-emerald-400 mb-2 font-bold text-xs">
                  <CheckCircle2 className="w-4.5 h-4.5" />
                  <span>CEO DECISION ISSUED</span>
                </div>
                <div className="font-sans text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {currentDecision.final_recommendation}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right panel: Active planning checklist */}
      {currentDecision && (
        <div className="glass-panel p-6 rounded-xl border border-slate-800 bg-slate-900/40 flex flex-col justify-between" style={{ animation: 'fadeIn 0.3s ease-out' }}>
          <div>
            <div className="flex items-center space-x-2 text-slate-300 mb-4 border-b border-slate-800 pb-2">
              <Bot className="w-4 h-4 text-purple-400" />
              <span className="text-xs uppercase tracking-wider font-bold">Execution Plan</span>
            </div>
            
            <div className="mb-4">
              <span className="text-[10px] text-slate-500 uppercase block">STRATEGY:</span>
              <p className="font-sans text-xs text-slate-300 mt-1 leading-relaxed">{currentDecision.plan.strategy}</p>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] text-slate-500 uppercase block">TASK CHECKLIST:</span>
              {currentDecision.plan.tasks.map((task) => {
                // Determine if task has been completed (based on activeStepIndex)
                const logIndex = streamedLogs.findIndex(l => l.agent.toLowerCase().includes(task.agent.toLowerCase()));
                const isDone = logIndex !== -1 && logIndex < activeStepIndex;
                const isCurrent = logIndex === activeStepIndex;

                return (
                  <div 
                    key={task.step}
                    className={`flex items-start space-x-2 text-xs p-2 rounded transition-all ${
                      isCurrent 
                        ? 'bg-purple-950/20 border border-purple-500/20 text-purple-200' 
                        : (isDone ? 'opacity-50 text-slate-500 line-through' : 'text-slate-400')
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                      isDone 
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' 
                        : (isCurrent 
                            ? 'bg-purple-900 text-purple-200 animate-pulse' 
                            : 'bg-slate-800 text-slate-500')
                    }`}>
                      {task.step}
                    </span>
                    <div className="flex-1">
                      <div className="font-bold text-[10px] uppercase text-slate-400">{task.agent}</div>
                      <p className="font-sans text-[11px] mt-0.5">{task.task}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
