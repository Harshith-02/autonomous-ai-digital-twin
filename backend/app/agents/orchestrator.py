import json
import logging
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Dict, Any, List

from app.models.decision import AgentDecision
from app.agents.planner import planner_agent
from app.agents.monitoring import monitoring_agent
from app.agents.maintenance import pdm_agent
from app.agents.production import production_agent
from app.agents.inventory import inventory_agent
from app.agents.energy import energy_agent
from app.agents.safety import safety_agent
from app.agents.forecast import forecast_agent
from app.agents.reflection import reflection_agent

logger = logging.getLogger("agents.ceo")

async def run_agent_workflow(goal: str, db: Session) -> Dict[str, Any]:
    """
    Triggers the CEO Agent coordination workflow:
    Planner -> Monitoring -> Production -> Inventory -> Energy -> Maintenance -> Safety -> Forecast -> Reflection -> CEO Final Decision
    """
    logger.info(f"CEO Agent received goal: '{goal}'")
    
    # 1. Planner Agent: Create structured tasks
    plan = planner_agent.plan_task(goal)
    
    # 2. Sequential Sub-agent Executions
    agent_outputs = {}
    logs = []
    
    # Step 1: Monitoring
    logs.append({
        "agent": "Planner Agent",
        "action": "Task Decomposition",
        "message": f"Decomposed goal '{goal}' into {len(plan['tasks'])} operational subtasks. Strategy: {plan['strategy']}",
        "timestamp": datetime.now().isoformat()
    })
    
    # Executing Monitoring
    monitor_res = monitoring_agent.monitor_factory(db)
    agent_outputs["Monitoring"] = monitor_res
    logs.append({
        "agent": "Monitoring Agent",
        "action": "Factory Telemetry Scan",
        "message": monitor_res["message"],
        "timestamp": datetime.now().isoformat()
    })
    
    # Executing Safety
    safety_res = safety_agent.audit_safety(db)
    agent_outputs["Safety"] = safety_res
    logs.append({
        "agent": "Safety Agent",
        "action": "Hazard Assessment",
        "message": safety_res["message"],
        "timestamp": datetime.now().isoformat()
    })
    
    # Executing Maintenance
    maint_res = pdm_agent.evaluate_maintenance(db)
    agent_outputs["Maintenance"] = maint_res
    logs.append({
        "agent": "Predictive Maintenance Agent",
        "action": "Health & RUL Prediction",
        "message": maint_res["message"],
        "timestamp": datetime.now().isoformat()
    })
    
    # Executing Production
    prod_res = production_agent.optimize_production(db)
    agent_outputs["Production"] = prod_res
    logs.append({
        "agent": "Production Optimization Agent",
        "action": "Throughput Bottleneck Scan",
        "message": prod_res["message"],
        "timestamp": datetime.now().isoformat()
    })
    
    # Executing Inventory
    inv_res = inventory_agent.audit_inventory()
    agent_outputs["Inventory"] = inv_res
    logs.append({
        "agent": "Inventory Agent",
        "action": "Stock & Supplier Audit",
        "message": inv_res["message"],
        "timestamp": datetime.now().isoformat()
    })
    
    # Executing Energy
    energy_res = energy_agent.optimize_energy(db)
    agent_outputs["Energy"] = energy_res
    logs.append({
        "agent": "Energy Optimization Agent",
        "action": "Load & Tariff Audit",
        "message": energy_res["message"],
        "timestamp": datetime.now().isoformat()
    })
    
    # Executing Forecast
    fore_res = forecast_agent.forecast_trends(db)
    agent_outputs["Forecast"] = fore_res
    logs.append({
        "agent": "Forecast Agent",
        "action": "LSTM & Prophet Projection",
        "message": fore_res["message"],
        "timestamp": datetime.now().isoformat()
    })
    
    # Executing Reflection
    reflect_res = reflection_agent.reflect(plan, agent_outputs)
    agent_outputs["Reflection"] = reflect_res
    logs.append({
        "agent": "Reflection Agent",
        "action": "Feasibility & Safety Audit",
        "message": reflect_res["message"],
        "timestamp": datetime.now().isoformat()
    })
    
    # 3. CEO Agent: Formulate final decision
    execution_feasible = reflect_res["is_feasible"]
    
    # Formulate recommendations based on agents output
    final_recommendations = []
    
    if not execution_feasible:
        final_recommendations.append("### PLAN REJECTED / SUSPENDED")
        final_recommendations.append("The Reflection Agent has flagged critical safety or machinery health limits. Operational safety takes precedence.")
        for ref in reflect_res["reflections"]:
            final_recommendations.append(f"- **Critique:** {ref}")
    else:
        final_recommendations.append("### PLAN APPROVED & COMMITTED")
        final_recommendations.append(f"Successfully optimized strategy for goal: **{goal}**")
        final_recommendations.append(f"- **Throughput Strategy:** {plan['strategy']}")
        
        # Pull specific recommendations from subagents
        if "increase" in goal.lower():
            final_recommendations.append("- **Conveyor Velocity:** Increase belt speed to 180 RPM.")
            final_recommendations.append("- **Inventory Dispatch:** Request SteelCorp to deliver 5,000 raw metal sheets (lead time 24h).")
        for rec in prod_res["recommendations"]:
            final_recommendations.append(f"- **Production Rec:** {rec}")
        for rec in energy_res["recommendations"]:
            final_recommendations.append(f"- **Energy Rec:** {rec}")
            
    final_recs_str = "\n".join(final_recommendations)
    
    logs.append({
        "agent": "CEO Agent",
        "action": "Final Decision Broadcast",
        "message": f"Compiled collaborative plan. Execution state: {'APPROVED' if execution_feasible else 'REVERSED/HALTED'}.",
        "timestamp": datetime.now().isoformat()
    })
    
    # 4. Save to Database
    decision = AgentDecision(
        goal=goal,
        execution_path=json.dumps([log["agent"] for log in logs]),
        plan=json.dumps(plan),
        reasoning_logs=json.dumps(logs),
        final_recommendation=final_recs_str,
        status="Success" if execution_feasible else "Halted"
    )
    db.add(decision)
    db.commit()
    db.refresh(decision)
    
    # Return structured output for UI
    return {
        "id": decision.id,
        "goal": decision.goal,
        "plan": plan,
        "execution_path": [log["agent"] for log in logs],
        "reasoning_logs": logs,
        "final_recommendation": final_recs_str,
        "status": decision.status,
        "timestamp": decision.timestamp.isoformat()
    }
