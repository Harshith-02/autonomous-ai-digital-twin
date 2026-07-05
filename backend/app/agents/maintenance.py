from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.machine import Machine
from app.ml.health_classifier import health_classifier
from app.ml.failure_predictor import failure_predictor

class MaintenanceAgent:
    def evaluate_maintenance(self, db: Session) -> Dict[str, Any]:
        """
        Runs health classification and failure prediction to schedule maintenance,
        calculate RUL, and project repair budgets.
        """
        machines = db.query(Machine).all()
        maintenance_schedule = []
        critical_count = 0
        warning_count = 0
        total_estimated_costs = 0.0

        for m in machines:
            # 1. Health Classification
            class_res = health_classifier.classify(
                m.temperature, m.vibration, m.operating_hours, m.health
            )
            
            # 2. Failure Probability (XGBoost)
            fail_prob = failure_predictor.predict_failure_probability(
                m.temperature, m.vibration, m.noise, m.operating_hours, m.efficiency
            )

            # Calculate Remaining Useful Life (RUL) in hours based on current health status
            # Base normal RUL is ~200 hours, degraded is lower, failed is near 0
            if m.status == "Failed":
                rul = max(0.0, round(m.health * 0.1, 1))
            elif m.status == "Degraded":
                rul = max(1.0, round(m.health * 0.8, 1))
            else:
                rul = max(10.0, round(m.health * 2.5, 1))

            # Classification override based on rules
            status_class = class_res["status"]
            if m.status == "Failed" or rul < 10.0:
                status_class = "Critical"
                critical_count += 1
            elif m.status == "Degraded" or rul < 80.0:
                status_class = "Warning"
                warning_count += 1

            # Estimate repair cost & MTTR
            est_cost = 0.0
            est_downtime = 0.0
            recommendation = "Normal operations. Schedule routine inspection in 50 hours."

            if status_class == "Critical":
                est_cost = 8500.0 if m.id == "welding" else (6000.0 if m.id == "cutting" else 3500.0)
                est_downtime = 4.0 # hours
                recommendation = "EMERGENCY DISPATCH: Shut down machine immediately. Replace bearings/heating coils."
            elif status_class == "Warning":
                est_cost = 2500.0 if m.id == "welding" else (1800.0 if m.id == "cutting" else 1200.0)
                est_downtime = 1.5 # hours
                recommendation = "PREVENTIVE TASK: Plan maintenance window in next 12 hours. Lubricate and recalibrate."

            total_estimated_costs += est_cost

            maintenance_schedule.append({
                "machine_id": m.id,
                "name": m.name,
                "health_class": status_class,
                "rul_hours": rul,
                "failure_probability_24h": round(fail_prob, 2),
                "estimated_repair_cost": est_cost,
                "estimated_downtime_hours": est_downtime,
                "recommendation": recommendation
            })

        # Sort schedule so Critical / Warning items bubble to top
        maintenance_schedule.sort(key=lambda x: (0 if x["health_class"] == "Critical" else (1 if x["health_class"] == "Warning" else 2)))

        return {
            "schedule": maintenance_schedule,
            "critical_count": critical_count,
            "warning_count": warning_count,
            "total_estimated_costs": total_estimated_costs,
            "message": f"Maintenance review complete. {critical_count} critical and {warning_count} warning machine conditions identified. Estimated total repair cost: ${total_estimated_costs:,.2f}."
        }

pdm_agent = MaintenanceAgent()
