import React from 'react';
import { 
  LayoutDashboard, Cpu, Activity, Package, Zap, Wrench, 
  ShieldAlert, TrendingUp, Play, FileText, Settings, Wifi, WifiOff 
} from 'lucide-react';
import { Machine } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activePage: string;
  setActivePage: (page: string) => void;
  isConnected: boolean;
  machines: Record<string, Machine>;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, activePage, setActivePage, isConnected, machines 
}) => {
  // Compute plant status based on machine health/status
  let plantStatus: 'NORMAL' | 'WARNING' | 'EMERGENCY' = 'NORMAL';
  let activeAlarmsCount = 0;

  Object.values(machines).forEach(m => {
    if (m.status === 'Failed') {
      plantStatus = 'EMERGENCY';
      activeAlarmsCount++;
    } else if (m.status === 'Degraded' && plantStatus !== 'EMERGENCY') {
      plantStatus = 'WARNING';
      activeAlarmsCount++;
    }
  });

  const menuItems = [
    { id: 'overview', name: 'Overview', icon: LayoutDashboard },
    { id: 'layout', name: 'Factory Layout', icon: Cpu },
    { id: 'machines', name: 'Machines', icon: Cpu },
    { id: 'production', name: 'Production', icon: Activity },
    { id: 'inventory', name: 'Inventory', icon: Package },
    { id: 'energy', name: 'Energy', icon: Zap },
    { id: 'maintenance', name: 'Maintenance', icon: Wrench },
    { id: 'safety', name: 'Safety', icon: ShieldAlert },
    { id: 'forecast', name: 'Forecast', icon: TrendingUp },
    { id: 'simulation', name: 'Simulation', icon: Play },
    { id: 'reports', name: 'Reports', icon: FileText },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between z-10">
        <div>
          {/* Logo / Header */}
          <div className="p-6 border-b border-slate-800 flex flex-col items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded bg-cyan-500 shadow-glow-cyan flex items-center justify-center text-slate-950 font-bold font-mono">DT</div>
              <span className="text-xl font-bold tracking-wider font-mono text-font-orbitron text-cyan-400">TWIN-X</span>
            </div>
            <span className="text-xs text-slate-500 mt-2 font-mono uppercase tracking-widest">Industry 4.0 Center</span>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/30 shadow-glow-cyan/10' 
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <span className="font-mono text-xs uppercase tracking-wide">{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-800 text-center text-[10px] text-slate-600 font-mono">
          SYSTEM VER: 4.1.0-TWIN<br />
          GEMINI AGENT SYSTEM
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-slate-900/60 border-b border-slate-800/80 px-6 flex items-center justify-between z-10">
          <div className="flex items-center space-x-4">
            <h1 className="text-sm font-mono uppercase tracking-wider text-slate-300">
              {menuItems.find(m => m.id === activePage)?.name} CONTROL
            </h1>
            <div className="h-4 w-[1px] bg-slate-800"></div>
            {/* Plant Status Indicator */}
            <div className="flex items-center space-x-2">
              <span className="text-[10px] text-slate-500 font-mono uppercase">PLANT STATUS:</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono tracking-wider animate-pulse ${
                plantStatus === 'NORMAL' 
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' 
                  : (plantStatus === 'WARNING' 
                      ? 'bg-amber-950 text-amber-400 border border-amber-500/20' 
                      : 'bg-red-950 text-red-400 border border-red-500/20')
              }`}>
                {plantStatus}
              </span>
              {activeAlarmsCount > 0 && (
                <span className="text-[10px] text-red-400 font-mono">({activeAlarmsCount} alerts)</span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-6">
            {/* Live Timestamp */}
            <div className="hidden md:flex flex-col text-right font-mono">
              <span className="text-xs text-slate-300">2026-07-05</span>
              <span className="text-[10px] text-slate-500">21:55:00 UTC</span>
            </div>

            {/* WebSocket connection status */}
            <div className="flex items-center space-x-2">
              {isConnected ? (
                <span className="flex items-center space-x-1.5 text-xs text-emerald-400 font-mono bg-emerald-950/40 px-2 py-1 rounded border border-emerald-500/20">
                  <Wifi className="w-3.5 h-3.5" />
                  <span className="text-[10px]">LIVE FEED</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1.5 text-xs text-red-400 font-mono bg-red-950/40 px-2 py-1 rounded border border-red-500/20 animate-pulse">
                  <WifiOff className="w-3.5 h-3.5" />
                  <span className="text-[10px]">SYNC LOST</span>
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Page Rendering */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-950">
          {children}
        </main>
      </div>
    </div>
  );
};
