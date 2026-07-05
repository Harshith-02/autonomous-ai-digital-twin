from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class IncidentBase(BaseModel):
    machine_id: str
    type: str
    severity: str
    description: str

class IncidentCreate(IncidentBase):
    pass

class IncidentResponse(IncidentBase):
    id: int
    timestamp: datetime
    resolved: bool
    root_cause: Optional[str] = None
    recommendation: Optional[str] = None
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True
