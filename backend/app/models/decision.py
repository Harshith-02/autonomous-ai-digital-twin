from sqlalchemy import Column, String, Integer, DateTime, Text
from sqlalchemy.sql import func
from app.database import Base

class AgentDecision(Base):
    __tablename__ = "agent_decisions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    goal = Column(String, nullable=False)
    execution_path = Column(Text, nullable=True) # JSON array of active agents e.g. ["CEO", "Planner", ...]
    plan = Column(Text, nullable=True)           # JSON planning structure
    reasoning_logs = Column(Text, nullable=True) # Complete reasoning trace
    final_recommendation = Column(Text, nullable=True)
    status = Column(String, default="Success") # Success, Failed
