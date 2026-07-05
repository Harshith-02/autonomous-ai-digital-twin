from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.machine import Machine

class ProductionAgent:
    def optimize_production(self, db: Session) -> Dict[str, Any]:
        """
        Analyzes line balances, machine throughput, bottleneck stations, and conveyor synchronization.
        """
        machines = db.query(Machine).all()
        bottlenecks = []
        recommendations = []
        
        # Calculate individual machine performance
        machine_stats = {}
        for m in machines:
            idle_pct = 0.0
            if m.status == "Failed":
                idle_pct = 100.0
            elif m.status == "Degraded":
                idle_pct = 40.0 + (100.0 - m.efficiency) * 0.5
            else:
                idle_pct = max(2.0, round((100.0 - m.efficiency) * 0.2, 1))

            machine_stats[m.id] = {
                "name": m.name,
                "efficiency": m.efficiency,
                "production_count": m.production_count,
                "idle_pct": idle_pct,
                "status": m.status
            }

        # Bottleneck classification logic
        # 1. Any failed machine is a bottleneck
        # 2. Welding is a natural single-point bottleneck due to process duration
        # 3. If a machine's efficiency drops below 85%
        for mid, stats in machine_stats.items():
            if stats["status"] == "Failed":
                bottlenecks.append({
                    "machine_id": mid,
                    "reason": f"Machine in {stats['status'].upper()} state, blocking downstream flow.",
                    "severity": "High"
                })
            elif stats["efficiency"] < 85.0:
                bottlenecks.append({
                    "machine_id": mid,
                    "reason": f"Low process efficiency ({stats['efficiency']:.1f}%), slowing down next conveyor queues.",
                    "severity": "Medium"
                })

        # Add natural welding check
        if "welding" in machine_stats and machine_stats["welding"]["status"] == "Normal":
            if machine_stats["welding"]["efficiency"] < 90.0:
                bottlenecks.append({
                    "machine_id": "welding",
                    "reason": "Robotic Welding cycle time is currently higher than drilling feeds.",
                    "severity": "Low"
                })

        # Generate action recommendations
        if bottlenecks:
            for b in bottlenecks:
                if b["severity"] == "High":
                    recommendations.append(f"Deploy maintenance to resolve {b['machine_id'].upper()} and route intermediate stock to buffering racks.")
                else:
                    recommendations.append(f"Tune process parameters on {b['machine_id'].upper()} to raise efficiency above 95%.")
        else:
            recommendations.append("Production line is balanced. Conveyor belt speed matched to packaging throughput.")
            
        return {
            "machine_stats": machine_stats,
            "bottlenecks": bottlenecks,
            "recommendations": recommendations,
            "message": f"Throughput audit: Found {len(bottlenecks)} lines requiring balancing. Main recomendation: {recommendations[0]}"
        }

production_agent = ProductionAgent()
