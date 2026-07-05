import asyncio
import pytest
from app.simulation.engine import SimulationEngine
from app.simulation.factory import INITIAL_FACTORY_STATE

def test_simulation_engine_initialization():
    engine = SimulationEngine()
    assert engine.state is not None
    assert "cutting" in engine.state
    assert engine.state["cutting"]["status"] == "Normal"

def test_simulation_engine_update_fluctuations():
    engine = SimulationEngine()
    initial_temp = engine.state["cutting"]["temperature"]
    
    # Run async function using standard asyncio loop wrapper
    asyncio.run(engine.update_state())
    
    updated_temp = engine.state["cutting"]["temperature"]
    assert updated_temp != initial_temp
    assert 20.0 < updated_temp < 100.0

def test_simulation_engine_fault_injection():
    engine = SimulationEngine()
    engine.set_override("machine_overheating", "cutting")
    
    async def run_steps():
        for _ in range(5):
            await engine.update_state()
            
    asyncio.run(run_steps())
        
    assert engine.state["cutting"]["status"] == "Failed"
    assert engine.state["cutting"]["temperature"] > INITIAL_FACTORY_STATE["cutting"]["temperature"]
