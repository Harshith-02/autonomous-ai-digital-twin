from sqlalchemy import Column, String, Integer, DateTime, Text, Float
from sqlalchemy.sql import func
from app.database import Base

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False) # e.g. Daily Operations Report, Maintenance Report
    type = Column(String, nullable=False) # Daily, Weekly, Monthly, Maintenance, Energy, Inventory, Production
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    summary = Column(Text, nullable=True)
    metrics = Column(Text, nullable=True) # JSON structure of metrics
    pdf_path = Column(String, nullable=True)
    risk_score = Column(Float, default=0.0)
