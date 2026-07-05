from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.machine import Machine
from app.ml.anomaly_detector import anomaly_detector

class MonitoringAgent:
    def monitor_factory(self, db: Session) -> Dict[str, Any]:
        """
        Inspects all live machine telemetry, runs ML anomaly checks,
        and returns a summary of operational health.
        """
        machines = db.query(Machine).all()
        anomalies = []
        healthy_count = 0
        degraded_count = 0
        failed_count = 0
        
        for m in machines:
            # Check status counts
            if m.status == "Normal":
                healthy_count += 1
            elif m.status == "Degraded":
                degraded_count += 1
            else:
                failed_count += 1
                
            # Run Anomaly Detector check on continuous parameters
            # temp, vibration, power, noise
            res = anomaly_detector.detect(m.temperature, m.vibration, m.power_consumption, m.noise)
            
            # If Isolation Forest detects anomaly or parameter is out of bounds
            is_anomaly = res["is_anomaly"]
            
            # Simple threshold checks as secondary confirmation
            if m.vibration > 4.5 or m.temperature > 80.0 or m.power_consumption > 30.0:
                is_anomaly = True
                
            if is_anomaly:
                anomalies.append({
                    "machine_id": m.id,
                    "name": m.name,
                    "vibration": round(m.vibration, 2),
                    "temperature": round(m.temperature, 1),
                    "power_consumption": round(m.power_consumption, 2),
                    "noise": round(m.noise, 1),
                    "confidence": round(res["confidence"], 2),
                    "severity": "Critical" if m.status == "Failed" or m.vibration > 6.0 else "Warning"
                })

        overall_status = "Healthy"
        if failed_count > 0:
            overall_status = "Emergency / Failure Active"
        elif degraded_count > 0 or len(anomalies) > 0:
            overall_status = "Degraded Operational Alert"

        return {
            "status": overall_status,
            "healthy_machines": healthy_count,
            "degraded_machines": degraded_count,
            "failed_machines": failed_count,
            "anomalies_detected": anomalies,
            "message": f"Factory status is {overall_status}. Detected {len(anomalies)} telemetry anomalies via Isolation Forest."
        }

monitoring_agent = MonitoringAgent()
