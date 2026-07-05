export interface Machine {
  id: string;
  name: string;
  status: 'Normal' | 'Degraded' | 'Failed' | 'Offline';
  temperature: number;
  rpm: number;
  power_consumption: number;
  current: number;
  voltage: number;
  pressure: number;
  vibration: number;
  noise: number;
  humidity: number;
  health: number;
  operating_hours: number;
  production_count: number;
  efficiency: number;
  energy_usage: number;
  downtime: number;
  maintenance_status: 'Good' | 'Pending' | 'Scheduled' | 'Maintenance_Required';
  last_updated: string;
}

export interface Warehouse {
  raw_materials: number;
  stamped_parts: number;
  finished_goods: number;
  storage_capacity: number;
  efficiency: number;
}

export interface LiveState {
  timestamp: string;
  step: number;
  overrides: string[];
  state: Record<string, Machine | Warehouse>;
}

export interface Incident {
  id: number;
  machine_id: string;
  type: string;
  severity: 'Info' | 'Warning' | 'Critical';
  description: string;
  timestamp: string;
  resolved: boolean;
  root_cause?: string;
  recommendation?: string;
  resolved_at?: string;
}

export interface AgentDecision {
  id: number;
  timestamp: string;
  goal: string;
  execution_path: string[];
  plan: {
    goal: string;
    strategy: string;
    tasks: Array<{
      step: number;
      agent: string;
      task: string;
      priority: string;
    }>;
  };
  reasoning_logs: Array<{
    agent: string;
    action: string;
    message: string;
    timestamp: string;
  }>;
  final_recommendation: string;
  status: string;
}

export interface Report {
  id: number;
  name: string;
  type: string;
  timestamp: string;
  summary: string;
  metrics: {
    total_power_kw: number;
    average_efficiency_pct: number;
    average_health_pct: number;
    total_production_units: number;
    active_incidents: number;
    risk_score: number;
  };
  pdf_path?: string;
  risk_score: number;
}
