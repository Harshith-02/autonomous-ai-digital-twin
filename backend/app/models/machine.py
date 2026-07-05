from sqlalchemy import Column, String, Float, Integer, DateTime, ForeignKey, Boolean
from sqlalchemy.sql import func
from app.database import Base

class Machine(Base):
    __tablename__ = "machines"

    id = Column(String, primary_key=True, index=True) # cutting, drilling, welding, painting, packaging, assembly_line, conveyor, quality, loading
    name = Column(String, nullable=False)
    status = Column(String, default="Normal") # Normal, Degraded, Failed, Offline
    temperature = Column(Float, default=25.0)
    rpm = Column(Float, default=0.0)
    power_consumption = Column(Float, default=0.0) # kW
    current = Column(Float, default=0.0) # A
    voltage = Column(Float, default=220.0) # V
    pressure = Column(Float, default=0.0) # bar
    vibration = Column(Float, default=0.0) # mm/s
    noise = Column(Float, default=0.0) # dB
    humidity = Column(Float, default=50.0) # %
    health = Column(Float, default=100.0) # 0 to 100
    operating_hours = Column(Float, default=0.0)
    production_count = Column(Integer, default=0)
    efficiency = Column(Float, default=100.0) # %
    energy_usage = Column(Float, default=0.0) # kWh
    downtime = Column(Float, default=0.0) # minutes
    maintenance_status = Column(String, default="Good") # Good, Pending, Scheduled, Maintenance_Required
    last_updated = Column(DateTime(timezone=True), onupdate=func.now(), default=func.now())

class TelemetryHistory(Base):
    __tablename__ = "telemetry_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    machine_id = Column(String, ForeignKey("machines.id"), nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    temperature = Column(Float)
    rpm = Column(Float)
    power_consumption = Column(Float)
    current = Column(Float)
    voltage = Column(Float)
    pressure = Column(Float)
    vibration = Column(Float)
    noise = Column(Float)
    humidity = Column(Float)
    health = Column(Float)
    efficiency = Column(Float)
    production_count = Column(Integer)
