from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class GoalRequest(BaseModel):
    goal: str

class AgentDecisionResponse(BaseModel):
    id: int
    timestamp: datetime
    goal: str
    execution_path: str
    plan: str
    reasoning_logs: str
    final_recommendation: str
    status: str

    class Config:
        from_attributes = True

class WhatIfRequest(BaseModel):
    scenario_type: str # machine_failure, demand_increase, energy_surge, worker_shortage
    target_machine: Optional[str] = None # e.g. "welding"
    modifier: float # multiplier or change factor e.g. 1.3 for +30% demand, 2.0 for double electricity

class WhatIfResponse(BaseModel):
    scenario: str
    production_loss: float # %
    cost_increase: float # %
    delivery_delays: float # hours
    worker_utilization: float # %
    machine_utilization: float # %
    insights: List[str]
