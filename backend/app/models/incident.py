from sqlalchemy import Column, String, Integer, DateTime, Boolean, Text
from sqlalchemy.sql import func
from app.database import Base

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    machine_id = Column(String, nullable=False, index=True)
    type = Column(String, nullable=False) # Overheating, Bearing Failure, Power Outage, Gas Leakage, etc.
    severity = Column(String, default="Warning") # Info, Warning, Critical
    description = Column(String, nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    resolved = Column(Boolean, default=False)
    root_cause = Column(Text, nullable=True)
    recommendation = Column(Text, nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
