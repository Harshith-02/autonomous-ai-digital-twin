from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class MachineBase(BaseModel):
    id: str
    name: str
    status: str
    temperature: float
    rpm: float
    power_consumption: float
    current: float
    voltage: float
    pressure: float
    vibration: float
    noise: float
    humidity: float
    health: float
    operating_hours: float
    production_count: int
    efficiency: float
    energy_usage: float
    downtime: float
    maintenance_status: str

class MachineResponse(MachineBase):
    last_updated: datetime

    class Config:
        from_attributes = True

class TelemetryHistoryResponse(BaseModel):
    id: int
    machine_id: str
    timestamp: datetime
    temperature: float
    rpm: float
    power_consumption: float
    current: float
    voltage: float
    pressure: float
    vibration: float
    noise: float
    humidity: float
    health: float
    efficiency: float
    production_count: int

    class Config:
        from_attributes = True
