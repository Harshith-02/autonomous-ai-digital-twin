import pytest
from app.agents.planner import planner_agent

def test_planner_agent_throughput():
    plan = planner_agent.plan_task("Increase production throughput by 20%")
    assert plan["goal"] == "Increase production throughput by 20%"
    assert "throughput" in plan["strategy"].lower()
    assert len(plan["tasks"]) > 0
    # Verify that the tasks include a Monitoring Agent step and Reflection Agent step
    agents_involved = [task["agent"] for task in plan["tasks"]]
    assert "Monitoring" in agents_involved
    assert "Reflection" in agents_involved

def test_planner_agent_energy():
    plan = planner_agent.plan_task("Reduce operational electricity costs")
    assert "energy" in plan["strategy"].lower() or "load" in plan["strategy"].lower()
