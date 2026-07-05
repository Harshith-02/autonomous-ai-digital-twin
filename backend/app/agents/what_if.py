from typing import List, Dict, Any
from app.schemas import WhatIfRequest, WhatIfResponse

def run_what_if_analysis(req: WhatIfRequest) -> WhatIfResponse:
    scenario_type = req.scenario_type
    target_machine = req.target_machine
    modifier = req.modifier if req.modifier > 0 else 1.0
    
    production_loss = 0.0
    cost_increase = 0.0
    delivery_delays = 0.0
    worker_utilization = 80.0
    machine_utilization = 75.0
    insights = []
    
    if scenario_type == "machine_failure":
        machine = target_machine or "welding"
        machine_name = machine.upper()
        # Machine C (welding) is a critical single-point bottleneck
        if machine == "welding":
            production_loss = 45.0
            cost_increase = 25.0
            delivery_delays = 18.0
            machine_utilization = 55.0
            worker_utilization = 60.0
            insights = [
                f"Critical bottleneck identified: {machine_name} failure halts subsequent packaging and quality stations.",
                "Idle labor costs accumulate at $2,500/hour during downtime.",
                "Recommended: Reroute temporary assembly tasks or engage emergency maintenance dispatch.",
                "Estimated repair cost: $8,400 with 3.5 hours MTTR."
            ]
        elif machine == "cutting":
            production_loss = 30.0
            cost_increase = 15.0
            delivery_delays = 10.0
            machine_utilization = 65.0
            worker_utilization = 70.0
            insights = [
                f"Machine A ({machine_name}) stoppage halts raw sheet-metal feeds.",
                "Downstream operations (drilling, welding) will run out of buffer stock in 2 hours.",
                "Recommended: Draw from Stamped Parts inventory buffer in Warehouse."
            ]
        else:
            # General machine
            production_loss = 15.0
            cost_increase = 8.0
            delivery_delays = 4.0
            machine_utilization = 70.0
            worker_utilization = 75.0
            insights = [
                f"{machine_name} outage represents a minor disruption.",
                "Workload can be partially absorbed by expanding night shifts once repaired.",
                "Estimated repair cost: $2,500."
            ]
            
    elif scenario_type == "demand_increase":
        pct = int((modifier - 1.0) * 100)
        production_loss = 0.0
        # demand increases, cost increases due to peak power and overtime
        cost_increase = pct * 0.4
        delivery_delays = max(0.0, (pct - 20) * 0.5)
        machine_utilization = min(98.0, 75.0 + pct * 0.6)
        worker_utilization = min(99.0, 80.0 + pct * 0.5)
        insights = [
            f"Demand increased by {pct}%. Production lines running at near-maximum capacity.",
            f"Conveyor belt speed must scale to 210 RPM (currently 150 RPM).",
            "Electricity costs spike due to peak-hour operations and thermal stress on Machine C.",
            "Recommended: Run a dedicated night shift to avoid high peak-demand tariffs."
        ]
        
    elif scenario_type == "energy_surge":
        pct = int((modifier - 1.0) * 100)
        production_loss = 5.0 # minor drop due to scheduling shifts
        cost_increase = pct * 0.35 # energy is ~35% of operational cost
        delivery_delays = 2.0
        machine_utilization = 70.0
        worker_utilization = 78.0
        insights = [
            f"Electricity cost rate surged by {pct}%.",
            "Peak operational hours represent an unacceptable cost penalty ($12,000 extra daily).",
            "Recommended: Automate shut-down or low-power standby mode for Cutting and Welding between 2 PM and 6 PM.",
            "Shift bulk metal cutting loads to 10 PM - 6 AM off-peak window."
        ]
        
    elif scenario_type == "worker_shortage":
        production_loss = 25.0
        cost_increase = 12.0
        delivery_delays = 12.0
        machine_utilization = 60.0
        worker_utilization = 98.0 # remaining workers are over-utilized
        insights = [
            "Worker shortage halts manual quality inspection and loading dock operations.",
            "Conveyor line must be throttled by 30% to prevent pile-up anomalies.",
            "Recommended: Reallocate packaging team to quality inspection; postpone non-critical shipping loads."
        ]
        
    else:
        # Default scenario
        production_loss = 10.0
        cost_increase = 5.0
        delivery_delays = 2.0
        insights = ["General scenario projection completed.", "Review machine health trends to prevent cumulative stress."]
        
    return WhatIfResponse(
        scenario=f"What-If: {scenario_type.replace('_', ' ').title()}" + (f" ({target_machine.upper()})" if target_machine else ""),
        production_loss=round(production_loss, 1),
        cost_increase=round(cost_increase, 1),
        delivery_delays=round(delivery_delays, 1),
        worker_utilization=round(worker_utilization, 1),
        machine_utilization=round(machine_utilization, 1),
        insights=insights
    )
