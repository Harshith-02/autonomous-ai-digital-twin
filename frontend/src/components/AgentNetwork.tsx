import React, { useMemo } from 'react';
import ReactFlow, { 
  Node, Edge, Position, MarkerType, Handle 
} from 'reactflow';
import 'reactflow/dist/style.css';

interface AgentNetworkProps {
  activeAgent: string | null;
}

// Custom Node component for futuristic look
const AgentNode = ({ data }: any) => {
  const isSelected = data.isSelected;
  return (
    <div className={`p-3 rounded-lg font-mono text-center transition-all ${
      isSelected 
        ? 'bg-cyan-950/80 border-2 border-cyan-400 shadow-glow-cyan text-cyan-200 scale-105' 
        : 'bg-slate-900 border border-slate-700 text-slate-400'
    }`}
    style={{ minWidth: '130px' }}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <div className="text-[10px] uppercase font-bold tracking-widest">{data.role}</div>
      <div className="text-xs font-bold mt-1">{data.label}</div>
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </div>
  );
};

const nodeTypes = {
  agentNode: AgentNode,
};

export const AgentNetwork: React.FC<AgentNetworkProps> = ({ activeAgent }) => {
  const activeAgentLower = activeAgent?.toLowerCase() || '';

  // Circular layout positions
  const agentNodes: Array<{ id: string; label: string; role: string; x: number; y: number }> = [
    { id: 'ceo', label: 'CEO Agent', role: 'Coordinator', x: 400, y: 50 },
    { id: 'planner', label: 'Planner Agent', role: 'Scheduler', x: 620, y: 120 },
    { id: 'monitoring', label: 'Monitoring Agent', role: 'Sensor Audit', x: 720, y: 230 },
    { id: 'production', label: 'Production Agent', role: 'Workloads', x: 720, y: 360 },
    { id: 'inventory', label: 'Inventory Agent', role: 'Supply Chain', x: 620, y: 470 },
    { id: 'energy', label: 'Energy Agent', role: 'Power Auditor', x: 400, y: 530 },
    { id: 'maintenance', label: 'Maintenance Agent', role: 'Predictive', x: 180, y: 470 },
    { id: 'safety', label: 'Safety Agent', role: 'HSE Officer', x: 80, y: 360 },
    { id: 'forecast', label: 'Forecast Agent', role: 'LSTM/Prophet', x: 80, y: 230 },
    { id: 'reflection', label: 'Reflection Agent', role: 'Evaluator', x: 180, y: 120 },
  ];

  const nodes = useMemo<Node[]>(() => {
    return agentNodes.map((agent) => {
      // Check if current agent name matches this node
      let isSelected = false;
      const labelLower = agent.label.toLowerCase();
      if (activeAgentLower) {
        if (labelLower.includes('ceo') && activeAgentLower.includes('ceo')) isSelected = true;
        else if (labelLower.includes('planner') && activeAgentLower.includes('planner')) isSelected = true;
        else if (labelLower.includes('monitoring') && activeAgentLower.includes('monitoring')) isSelected = true;
        else if (labelLower.includes('production') && activeAgentLower.includes('production')) isSelected = true;
        else if (labelLower.includes('inventory') && activeAgentLower.includes('inventory')) isSelected = true;
        else if (labelLower.includes('energy') && activeAgentLower.includes('energy')) isSelected = true;
        else if (labelLower.includes('maintenance') && activeAgentLower.includes('maintenance')) isSelected = true;
        else if (labelLower.includes('safety') && activeAgentLower.includes('safety')) isSelected = true;
        else if (labelLower.includes('forecast') && activeAgentLower.includes('forecast')) isSelected = true;
        else if (labelLower.includes('reflection') && activeAgentLower.includes('reflection')) isSelected = true;
      }

      return {
        id: agent.id,
        type: 'agentNode',
        position: { x: agent.x, y: agent.y },
        data: { 
          label: agent.label, 
          role: agent.role,
          isSelected 
        },
      };
    });
  }, [activeAgentLower]);

  const edges = useMemo<Edge[]>(() => {
    const defaultEdges = [
      { source: 'ceo', target: 'planner' },
      { source: 'planner', target: 'monitoring' },
      { source: 'monitoring', target: 'production' },
      { source: 'production', target: 'inventory' },
      { source: 'inventory', target: 'energy' },
      { source: 'energy', target: 'maintenance' },
      { source: 'maintenance', target: 'safety' },
      { source: 'safety', target: 'forecast' },
      { source: 'forecast', target: 'reflection' },
      { source: 'reflection', target: 'ceo' },
    ];

    return defaultEdges.map((e, idx) => {
      // Find out if the source node is currently active
      const sourceNode = agentNodes.find(n => n.id === e.source);
      let isSourceActive = false;
      if (sourceNode && activeAgentLower) {
        const labelLower = sourceNode.label.toLowerCase();
        if (labelLower.includes('ceo') && activeAgentLower.includes('ceo')) isSourceActive = true;
        else if (labelLower.includes('planner') && activeAgentLower.includes('planner')) isSourceActive = true;
        else if (labelLower.includes('monitoring') && activeAgentLower.includes('monitoring')) isSourceActive = true;
        else if (labelLower.includes('production') && activeAgentLower.includes('production')) isSourceActive = true;
        else if (labelLower.includes('inventory') && activeAgentLower.includes('inventory')) isSourceActive = true;
        else if (labelLower.includes('energy') && activeAgentLower.includes('energy')) isSourceActive = true;
        else if (labelLower.includes('maintenance') && activeAgentLower.includes('maintenance')) isSourceActive = true;
        else if (labelLower.includes('safety') && activeAgentLower.includes('safety')) isSourceActive = true;
        else if (labelLower.includes('forecast') && activeAgentLower.includes('forecast')) isSourceActive = true;
        else if (labelLower.includes('reflection') && activeAgentLower.includes('reflection')) isSourceActive = true;
      }

      return {
        id: `e-${e.source}-${e.target}`,
        source: e.source,
        target: e.target,
        animated: isSourceActive,
        style: { 
          stroke: isSourceActive ? '#06b6d4' : '#334155',
          strokeWidth: isSourceActive ? 3.0 : 1.5,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isSourceActive ? '#06b6d4' : '#334155',
        },
      };
    });
  }, [activeAgentLower]);

  return (
    <div className="w-full h-[600px] border border-slate-800 rounded-xl relative overflow-hidden bg-slate-950">
      <div className="absolute top-4 left-4 font-mono z-10">
        <span className="text-xs uppercase text-slate-500 tracking-wider">Multi-Agent Coordination</span>
        <h3 className="text-lg font-bold text-slate-200">Active agent collaboration loop</h3>
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        nodesDraggable={false}
        zoomOnScroll={false}
        zoomOnPinch={false}
        panOnDrag={false}
      />
    </div>
  );
};
