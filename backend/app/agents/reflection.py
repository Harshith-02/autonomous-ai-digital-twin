from typing import List, Dict, Any

class ReflectionAgent:
    def reflect(self, plan: Dict[str, Any], agent_outputs: Dict[str, Any]) -> Dict[str, Any]:
        """
        Critically reviews the plan and outputs from other agents,
        suggests safer or more efficient alternatives, and refines recommendations.
        """
        reflections = []
        is_safe = True
        
        # Pull key information from agent outputs
        safety_out = agent_outputs.get("Safety", {})
        maint_out = agent_outputs.get("Maintenance", {})
        inventory_out = agent_outputs.get("Inventory", {})
        energy_out = agent_outputs.get("Energy", {})
        
        # 1. Evaluate safety hazards
        if safety_out.get("emergency_triggered", False):
            reflections.append("CRITICAL: Safety Agent triggered Emergency State! Overriding production goal. Plant safety must take priority over throughput.")
            is_safe = False
            
        # 2. Evaluate machine health warning
        critical_maint = maint_out.get("critical_count", 0)
        if critical_maint > 0:
            reflections.append(f"WARNING: There are {critical_maint} machinery items in Critical health state. Driving the lines harder will cause catastrophic bearing/motor failures.")
            is_safe = False
            
        # 3. Evaluate inventory stock levels
        shortage_risk = inventory_out.get("shortage_risk", "Low")
        if shortage_risk in ["Warning", "Critical"]:
            reflections.append(f"RISK: Inventory indicates {shortage_risk} stockout risk. Increasing throughput without immediate supplier dispatch is impossible.")
            
        # 4. Energy cost warnings
        current_tier = energy_out.get("current_tariff_tier", "Standard")
        if current_tier == "Peak":
            reflections.append("OPPORTUNITY: Current energy tariff is Peak. Running massive loads right now incurs a 50% price premium. Recommend throttling non-urgent buffers until Standard/Off-Peak hours.")

        if is_safe and not reflections:
            reflections.append("PLAN VERIFIED: No safety warnings, critical inventory shortages, or severe machine hazards found. Proceed with execution.")
            
        return {
            "is_feasible": is_safe,
            "reflections": reflections,
            "verdict": "REJECTED / REVISED" if not is_safe else "APPROVED",
            "message": "Reflection Agent evaluation: " + (reflections[0] if reflections else "Plan is fully optimal and approved.")
        }

reflection_agent = ReflectionAgent()
