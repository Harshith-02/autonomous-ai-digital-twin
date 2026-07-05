from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.machine import Machine
from app.simulation import sim_engine

class SafetyAgent:
    def audit_safety(self, db: Session) -> Dict[str, Any]:
        """
        Scans factory telemetry for structural risks (fire, gas leaks, over-temps)
        and worker safety non-compliance.
        """
        machines = db.query(Machine).all()
        active_overrides = sim_engine.active_overrides
        
        hazards = []
        recommendations = []
        is_emergency = False
        
        # 1. Overheating check
        for m in machines:
            if m.temperature > 85.0 and m.id != "welding": # welding naturally hot
                hazards.append({
                    "type": "Critical Overheat",
                    "machine_id": m.id,
                    "description": f"Machine {m.id.upper()} temperature is dangerously high ({m.temperature:.1f}°C).",
                    "severity": "Critical"
                })
                recommendations.append(f"Initiate cooling protocol on {m.id.upper()} immediately or trigger EMERGENCY STOP.")
                is_emergency = True
            elif m.temperature > 140.0 and m.id == "welding":
                hazards.append({
                    "type": "Critical Welding Temperature",
                    "machine_id": m.id,
                    "description": f"Welding sensor indicates extreme thermal output ({m.temperature:.1f}°C).",
                    "severity": "Critical"
                })
                recommendations.append("Halt welding robot sequence. Engage nitrogen shield purges.")
                is_emergency = True

        # 2. Simulated Gas Leakage
        if active_overrides.get("gas_leakage", False):
            hazards.append({
                "type": "Gas Leakage Detected",
                "machine_id": "plant",
                "description": "Explosive shield-gas pressure drop. Sensor array flags ambient carbon concentration.",
                "severity": "Critical"
            })
            recommendations.append("EVACUATE BUILDING. Engage structural exhaust vents and cut main power grid.")
            is_emergency = True

        # 3. Fire Risk
        # High heat + high vibration + spark noise indicates high fire risk
        for m in machines:
            if m.temperature > 75.0 and m.vibration > 4.5:
                hazards.append({
                    "type": "Elevated Fire Risk",
                    "machine_id": m.id,
                    "description": f"Machinery {m.id.upper()} has high heat combined with structural friction.",
                    "severity": "Warning"
                })
                recommendations.append(f"Deploy automated fire suppressant to {m.id.upper()} casing and inspect lubricant channels.")

        # 4. Worker Safety Violations (YOLOv11 emulation)
        # If worker shortage is active or randomly simulated
        if active_overrides.get("worker_shortage", False):
            hazards.append({
                "type": "Worker Compliance Alert",
                "machine_id": "assembly_line",
                "description": "YOLO Camera 4 detects operator operating loading cranes without standard hardhat/PPE.",
                "severity": "Warning"
            })
            recommendations.append("Issue automated warning over overhead PA and pause crane operation.")

        status = "Emergency State" if is_emergency else ("Warning Alerts" if hazards else "Safe")

        return {
            "status": status,
            "hazards": hazards,
            "emergency_triggered": is_emergency,
            "recommendations": recommendations,
            "message": f"Safety Audit: Plant is {status}. Found {len(hazards)} hazards."
        }

safety_agent = SafetyAgent()
