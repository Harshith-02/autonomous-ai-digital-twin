import random
from typing import Dict, Any

# Define baseline normal states for each machine and component
INITIAL_FACTORY_STATE = {
    "cutting": {
        "name": "Machine A - Cutting",
        "status": "Normal",
        "temperature": 62.5,  # °C
        "rpm": 3200.0,
        "power_consumption": 14.8,  # kW
        "current": 24.2,  # A
        "voltage": 220.0,  # V
        "pressure": 0.0,  # bar (not used for cutting)
        "vibration": 2.1,  # mm/s
        "noise": 82.0,  # dB
        "humidity": 45.0,  # %
        "health": 100.0,  # %
        "operating_hours": 120.0,
        "production_count": 4200,
        "efficiency": 97.5,  # %
        "energy_usage": 1780.0,  # kWh
        "downtime": 12.0,  # minutes
        "maintenance_status": "Good"
    },
    "drilling": {
        "name": "Machine B - Drilling",
        "status": "Normal",
        "temperature": 54.0,
        "rpm": 2400.0,
        "power_consumption": 11.2,
        "current": 18.5,
        "voltage": 219.8,
        "pressure": 4.2,  # pneumatic pressure
        "vibration": 2.8,
        "noise": 78.5,
        "humidity": 45.0,
        "health": 98.0,
        "operating_hours": 145.0,
        "production_count": 3150,
        "efficiency": 96.2,
        "energy_usage": 1624.0,
        "downtime": 18.0,
        "maintenance_status": "Good"
    },
    "welding": {
        "name": "Machine C - Welding",
        "status": "Normal",
        "temperature": 115.0,  # high local heat
        "rpm": 0.0,  # robotic welding arm
        "power_consumption": 22.5,
        "current": 42.1,
        "voltage": 220.2,
        "pressure": 5.8,  # gas shielding pressure
        "vibration": 1.4,
        "noise": 89.0,
        "humidity": 45.0,
        "health": 95.0,
        "operating_hours": 89.0,
        "production_count": 2840,
        "efficiency": 98.0,
        "energy_usage": 2002.5,
        "downtime": 8.0,
        "maintenance_status": "Good"
    },
    "painting": {
        "name": "Machine D - Painting",
        "status": "Normal",
        "temperature": 24.5,  # low controlled temp
        "rpm": 0.0,
        "power_consumption": 7.4,
        "current": 9.8,
        "voltage": 220.0,
        "pressure": 4.8,  # paint spray pressure
        "vibration": 0.7,
        "noise": 68.0,
        "humidity": 65.0,  # higher humidity control
        "health": 99.0,
        "operating_hours": 210.0,
        "production_count": 2500,
        "efficiency": 95.8,
        "energy_usage": 1554.0,
        "downtime": 15.0,
        "maintenance_status": "Good"
    },
    "packaging": {
        "name": "Machine E - Packaging",
        "status": "Normal",
        "temperature": 34.0,
        "rpm": 1100.0,
        "power_consumption": 5.8,
        "current": 7.6,
        "voltage": 220.1,
        "pressure": 2.5,  # compression pressure
        "vibration": 1.1,
        "noise": 74.0,
        "humidity": 50.0,
        "health": 97.5,
        "operating_hours": 320.0,
        "production_count": 2490,
        "efficiency": 99.1,
        "energy_usage": 1856.0,
        "downtime": 5.0,
        "maintenance_status": "Good"
    },
    # Other components
    "assembly_line": {
        "name": "Assembly Line",
        "status": "Normal",
        "temperature": 22.0,
        "rpm": 0.0,
        "power_consumption": 10.5,
        "current": 14.2,
        "voltage": 220.0,
        "pressure": 0.0,
        "vibration": 0.5,
        "noise": 65.0,
        "humidity": 48.0,
        "health": 100.0,
        "operating_hours": 500.0,
        "production_count": 2480,
        "efficiency": 98.5,
        "energy_usage": 5250.0,
        "downtime": 20.0,
        "maintenance_status": "Good"
    },
    "conveyor": {
        "name": "Conveyor Belts",
        "status": "Normal",
        "temperature": 28.0,
        "rpm": 150.0,
        "power_consumption": 4.2,
        "current": 5.5,
        "voltage": 220.0,
        "pressure": 0.0,
        "vibration": 1.8,
        "noise": 71.0,
        "humidity": 48.0,
        "health": 99.0,
        "operating_hours": 600.0,
        "production_count": 12400,
        "efficiency": 99.5,
        "energy_usage": 2520.0,
        "downtime": 2.0,
        "maintenance_status": "Good"
    },
    "quality_inspection": {
        "name": "Quality Inspection Station",
        "status": "Normal",
        "temperature": 21.5,
        "rpm": 0.0,
        "power_consumption": 2.5,
        "current": 3.2,
        "voltage": 220.0,
        "pressure": 0.0,
        "vibration": 0.2,
        "noise": 55.0,
        "humidity": 45.0,
        "health": 100.0,
        "operating_hours": 1200.0,
        "production_count": 2480, # items inspected
        "efficiency": 99.8, # inspection accuracy
        "energy_usage": 3000.0,
        "downtime": 0.0,
        "maintenance_status": "Good"
    },
    "loading_dock": {
        "name": "Loading Dock",
        "status": "Normal",
        "temperature": 20.0,
        "rpm": 0.0,
        "power_consumption": 1.5,
        "current": 2.0,
        "voltage": 220.0,
        "pressure": 0.0,
        "vibration": 0.1,
        "noise": 60.0,
        "humidity": 50.0,
        "health": 100.0,
        "operating_hours": 1500.0,
        "production_count": 2400, # products shipped
        "efficiency": 98.2,
        "energy_usage": 2250.0,
        "downtime": 0.0,
        "maintenance_status": "Good"
    },
    "warehouse": {
        "name": "Warehouse Inventory",
        "status": "Normal",
        "raw_materials": 15000,
        "stamped_parts": 8400,
        "finished_goods": 4200,
        "storage_capacity": 50000,
        "efficiency": 98.5
    }
}

# Threshold parameters for anomaly triggers
THRESHOLDS = {
    "cutting": {"temperature": 85.0, "vibration": 5.0, "power": 25.0},
    "drilling": {"temperature": 75.0, "vibration": 6.5, "power": 20.0},
    "welding": {"temperature": 150.0, "vibration": 3.0, "power": 35.0},
    "painting": {"temperature": 35.0, "vibration": 2.0, "power": 15.0},
    "packaging": {"temperature": 50.0, "vibration": 3.0, "power": 12.0},
    "conveyor": {"temperature": 45.0, "vibration": 4.5, "power": 8.0},
}
