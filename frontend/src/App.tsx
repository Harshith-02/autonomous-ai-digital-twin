import { useState, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Overview } from './pages/Overview';
import { Machines } from './pages/Machines';
import { Production } from './pages/Production';
import { Inventory } from './pages/Inventory';
import { Energy } from './pages/Energy';
import { Maintenance } from './pages/Maintenance';
import { Safety } from './pages/Safety';
import { Forecast } from './pages/Forecast';
import { Simulation } from './pages/Simulation';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';
import { FactoryFloor } from './components/FactoryFloor';
import { AgentNetwork } from './components/AgentNetwork';
import { ChatInterface } from './components/ChatInterface';
import { useWebSocket } from './hooks/useWebSocket';
import { Machine, Warehouse, Incident } from './types';
import { INITIAL_FACTORY_STATE } from './components/FactoryFloor'; // We can construct a fallback

export default function App() {
  const [activePage, setActivePage] = useState('overview');
  
  // Seed fallback state until backend connects
  const [machines, setMachines] = useState<Record<string, Machine>>({
    cutting: { id: 'cutting', name: 'Machine A - Cutting', status: 'Normal', temperature: 62.5, rpm: 3200, power_consumption: 14.8, current: 24, voltage: 220, pressure: 0, vibration: 2.1, noise: 82, humidity: 45, health: 100, operating_hours: 120, production_count: 4200, efficiency: 97.5, energy_usage: 1780, downtime: 12, maintenance_status: 'Good', last_updated: '' },
    drilling: { id: 'drilling', name: 'Machine B - Drilling', status: 'Normal', temperature: 54, rpm: 2400, power_consumption: 11.2, current: 18, voltage: 220, pressure: 4, vibration: 2.8, noise: 78, humidity: 45, health: 98, operating_hours: 145, production_count: 3150, efficiency: 96.2, energy_usage: 1624, downtime: 18, maintenance_status: 'Good', last_updated: '' },
    welding: { id: 'welding', name: 'Machine C - Welding', status: 'Normal', temperature: 115, rpm: 0, power_consumption: 22.5, current: 42, voltage: 220, pressure: 5.8, vibration: 1.4, noise: 89, humidity: 45, health: 95, operating_hours: 89, production_count: 2840, efficiency: 98, energy_usage: 2002, downtime: 8, maintenance_status: 'Good', last_updated: '' },
    painting: { id: 'painting', name: 'Machine D - Painting', status: 'Normal', temperature: 24.5, rpm: 0, power_consumption: 7.4, current: 9.8, voltage: 220, pressure: 4.8, vibration: 0.7, noise: 68, humidity: 65, health: 99, operating_hours: 210, production_count: 2500, efficiency: 95.8, energy_usage: 1554, downtime: 15, maintenance_status: 'Good', last_updated: '' },
    packaging: { id: 'packaging', name: 'Machine E - Packaging', status: 'Normal', temperature: 34, rpm: 1100, power_consumption: 5.8, current: 7.6, voltage: 220, pressure: 2.5, vibration: 1.1, noise: 74, humidity: 50, health: 97.5, operating_hours: 320, production_count: 2490, efficiency: 99.1, energy_usage: 1856, downtime: 5, maintenance_status: 'Good', last_updated: '' },
    assembly_line: { id: 'assembly_line', name: 'Assembly Line', status: 'Normal', temperature: 22, rpm: 0, power_consumption: 10.5, current: 14.2, voltage: 220, pressure: 0, vibration: 0.5, noise: 65, humidity: 48, health: 100, operating_hours: 500, production_count: 2480, efficiency: 98.5, energy_usage: 5250, downtime: 20, maintenance_status: 'Good', last_updated: '' },
    conveyor: { id: 'conveyor', name: 'Conveyor Belts', status: 'Normal', temperature: 28, rpm: 150, power_consumption: 4.2, current: 5.5, voltage: 220, pressure: 0, vibration: 1.8, noise: 71, humidity: 48, health: 99, operating_hours: 600, production_count: 12400, efficiency: 99.5, energy_usage: 2520, downtime: 2, maintenance_status: 'Good', last_updated: '' },
    quality_inspection: { id: 'quality_inspection', name: 'Quality Station', status: 'Normal', temperature: 21.5, rpm: 0, power_consumption: 2.5, current: 3.2, voltage: 220, pressure: 0, vibration: 0.2, noise: 55, humidity: 45, health: 100, operating_hours: 1200, production_count: 2480, efficiency: 99.8, energy_usage: 3000, downtime: 0, maintenance_status: 'Good', last_updated: '' },
    loading_dock: { id: 'loading_dock', name: 'Loading Dock', status: 'Normal', temperature: 20, rpm: 0, power_consumption: 1.5, current: 2, voltage: 220, pressure: 0, vibration: 0.1, noise: 60, humidity: 50, health: 100, operating_hours: 1500, production_count: 2400, efficiency: 98.2, energy_usage: 2250, downtime: 0, maintenance_status: 'Good', last_updated: '' }
  });

  const [warehouse, setWarehouse] = useState<Warehouse>({
    raw_materials: 12000,
    stamped_parts: 6500,
    finished_goods: 3200,
    storage_capacity: 50000,
    efficiency: 98.5
  });

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [activeOverrides, setActiveOverrides] = useState<string[]>([]);
  const [activeAgent, setActiveAgent] = useState<string | null>(null);

  const fetchLiveState = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/machines');
      const data = await res.json();
      
      const mappedMachines: Record<string, Machine> = {};
      data.machines.forEach((m: Machine) => {
        mappedMachines[m.id] = m;
      });
      setMachines(mappedMachines);
      setWarehouse(data.warehouse);
    } catch (err) {
      console.warn("Failed fetching live state HTTP. Standard fallback active.", err);
    }
  };

  const fetchIncidents = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/incidents');
      const data = await res.json();
      setIncidents(data);
    } catch (err) {
      console.warn("Failed fetching incidents HTTP.", err);
    }
  };

  // Sync state over WebSockets
  const handleWebSocketMessage = useCallback((payload: any) => {
    const mappedMachines: Record<string, Machine> = {};
    Object.entries(payload.state).forEach(([key, val]: any) => {
      if (key !== 'warehouse') {
        mappedMachines[key] = { ...val, id: val.id || key };
      }
    });
    setMachines(mappedMachines);
    if (payload.state.warehouse) {
      setWarehouse(payload.state.warehouse as Warehouse);
    }
    setActiveOverrides(payload.overrides);
  }, []);

  const { isConnected } = useWebSocket(handleWebSocketMessage);

  useEffect(() => {
    fetchLiveState();
    fetchIncidents();
    // Poll incidents list every 3 seconds to keep alert tray synced
    const interval = setInterval(fetchIncidents, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleStateMutation = () => {
    fetchLiveState();
    fetchIncidents();
  };

  return (
    <Layout 
      activePage={activePage} 
      setActivePage={setActivePage} 
      isConnected={isConnected} 
      machines={machines}
    >
      {activePage === 'overview' && (
        <Overview 
          machines={machines} 
          warehouse={warehouse} 
          incidents={incidents} 
          activeOverrides={activeOverrides}
        />
      )}

      {activePage === 'layout' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="space-y-6">
            <FactoryFloor machines={machines} />
            <ChatInterface 
              onAgentActive={setActiveAgent} 
              onDecisionAdded={fetchIncidents}
            />
          </div>
          <div>
            <AgentNetwork activeAgent={activeAgent} />
          </div>
        </div>
      )}

      {activePage === 'machines' && <Machines machines={machines} />}

      {activePage === 'production' && <Production machines={machines} />}

      {activePage === 'inventory' && <Inventory warehouse={warehouse} />}

      {activePage === 'energy' && <Energy machines={machines} />}

      {activePage === 'maintenance' && <Maintenance machines={machines} />}

      {activePage === 'safety' && (
        <Safety 
          machines={machines} 
          incidents={incidents} 
          activeOverrides={activeOverrides}
        />
      )}

      {activePage === 'forecast' && <Forecast />}

      {activePage === 'simulation' && (
        <Simulation 
          onInject={handleStateMutation} 
          activeOverrides={activeOverrides}
        />
      )}

      {activePage === 'reports' && <Reports />}

      {activePage === 'settings' && <Settings />}
    </Layout>
  );
}
