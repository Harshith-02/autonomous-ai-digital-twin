from typing import List, Dict, Any

class PlannerAgent:
    def plan_task(self, goal: str) -> Dict[str, Any]:
        """
        Deconstructs a user goal into structured sub-tasks.
        """
        g_lower = goal.lower()
        
        if "increase" in g_lower or "production" in g_lower or "throughput" in g_lower:
            plan = {
                "goal": goal,
                "strategy": "Scale throughput across Cutting and Drilling, expand buffer capacities, and schedule active shifts.",
                "tasks": [
                    {"step": 1, "agent": "Monitoring", "task": "Assess baseline machinery telemetry and temperature limits.", "priority": "High"},
                    {"step": 2, "agent": "Production", "task": "Identify conveyor feed bottlenecks and drilling station throttle caps.", "priority": "High"},
                    {"step": 3, "agent": "Inventory", "task": "Check raw sheet-metal quantities in Warehouse for a 20% surge.", "priority": "Medium"},
                    {"step": 4, "agent": "Energy", "task": "Shift expanded cutting workloads to off-peak periods to control power bills.", "priority": "Medium"},
                    {"step": 5, "agent": "Maintenance", "task": "Verify Remaining Useful Life (RUL) limits before driving motors at high RPM.", "priority": "High"},
                    {"step": 6, "agent": "Simulation", "task": "Simulate what-if capacity limits under the proposed 20% load surge.", "priority": "Medium"},
                    {"step": 7, "agent": "Reflection", "task": "Evaluate safety risks and refine the final throughput strategy.", "priority": "High"}
                ]
            }
        elif "energy" in g_lower or "electricity" in g_lower or "power" in g_lower or "cost" in g_lower:
            plan = {
                "goal": goal,
                "strategy": "Implement load-shifting, automate idle standby, and schedule heavy-load machines to off-peak night windows.",
                "tasks": [
                    {"step": 1, "agent": "Monitoring", "task": "Scan live power loads and identify peak power spikes.", "priority": "High"},
                    {"step": 2, "agent": "Energy", "task": "Calculate potential savings by scheduling Welding and Cutting to 10 PM - 6 AM.", "priority": "High"},
                    {"step": 3, "agent": "Production", "task": "Audit line idle times and coordinate conveyor synchronization.", "priority": "Medium"},
                    {"step": 4, "agent": "Maintenance", "task": "Ensure lubrication status is optimized to reduce mechanical friction/amp draw.", "priority": "Low"},
                    {"step": 5, "agent": "Simulation", "task": "Run scenario testing: calculate production impact of a 4-hour midday welding shutdown.", "priority": "High"},
                    {"step": 6, "agent": "Reflection", "task": "Verify delivery dates are preserved under the shifted scheduling model.", "priority": "High"}
                ]
            }
        elif "fail" in g_lower or "maintenance" in g_lower or "maintenance schedule" in g_lower:
            plan = {
                "goal": goal,
                "strategy": "Assess mechanical health indicators, isolate impending wear, and schedule preventive workorders.",
                "tasks": [
                    {"step": 1, "agent": "Monitoring", "task": "Collect vibration, temperature, and acoustic noise data.", "priority": "High"},
                    {"step": 2, "agent": "Maintenance", "task": "Run Random Forest condition model and estimate machine Remaining Useful Life (RUL).", "priority": "High"},
                    {"step": 3, "agent": "Production", "task": "Assess production schedule and allocate downtime maintenance windows.", "priority": "Medium"},
                    {"step": 4, "agent": "Inventory", "task": "Verify replacement bearing and cutting blade stock levels in warehouse.", "priority": "Medium"},
                    {"step": 5, "agent": "Simulation", "task": "Model production delays during the planned 2-hour machine outage.", "priority": "Medium"},
                    {"step": 6, "agent": "Reflection", "task": "Refine dispatch timeline to minimize customer shipment delays.", "priority": "High"}
                ]
            }
        else:
            # Default general plan
            plan = {
                "goal": goal,
                "strategy": "Run general operational audit across all agent layers.",
                "tasks": [
                    {"step": 1, "agent": "Monitoring", "task": "Scan live telemetry indicators for anomalies.", "priority": "High"},
                    {"step": 2, "agent": "Production", "task": "Assess general line efficiency and throughput status.", "priority": "Medium"},
                    {"step": 3, "agent": "Inventory", "task": "Audit warehouse stockpiles.", "priority": "Medium"},
                    {"step": 4, "agent": "Energy", "task": "Analyze power metrics and identify waste.", "priority": "Low"},
                    {"step": 5, "agent": "Maintenance", "task": "Check machinery health and warning thresholds.", "priority": "Medium"},
                    {"step": 6, "agent": "Reflection", "task": "Compile unified operations summary and dispatch guidelines.", "priority": "High"}
                ]
            }
            
        return plan

planner_agent = PlannerAgent()
