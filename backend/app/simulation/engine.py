import asyncio
import copy
import logging
import random
from datetime import datetime
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.machine import Machine, TelemetryHistory
from app.models.incident import Incident
from app.simulation.factory import INITIAL_FACTORY_STATE, THRESHOLDS

logger = logging.getLogger("simulation")

class SimulationEngine:
    def __init__(self):
        # Deep copy to avoid mutating the original template
        self.state = copy.deepcopy(INITIAL_FACTORY_STATE)
        self.active_overrides: Dict[str, Any] = {}
        self.running = False
        self.step_counter = 0
        self.websocket_connections: List[Any] = []
        self._lock = asyncio.Lock()

    def set_override(self, name: str, value: Any):
        self.active_overrides[name] = value
        logger.info(f"Simulation override set: {name} = {value}")

    def clear_override(self, name: str):
        if name in self.active_overrides:
            del self.active_overrides[name]
            logger.info(f"Simulation override cleared: {name}")

    def clear_all_overrides(self):
        self.active_overrides.clear()
        # Reset machine status
        for key in self.state:
            if key == "warehouse":
                continue
            self.state[key]["status"] = "Normal"
            self.state[key]["health"] = min(100.0, self.state[key]["health"] + 20.0) # boost health on repair
            if self.state[key]["maintenance_status"] == "Maintenance_Required":
                self.state[key]["maintenance_status"] = "Good"
        logger.info("All simulation overrides cleared & machines repaired.")

    async def update_state(self):
        async with self._lock:
            self.step_counter += 1
            
            # Extract common overrides
            power_outage = self.active_overrides.get("power_outage", False)
            emergency_shutdown = self.active_overrides.get("emergency_shutdown", False)
            inventory_shortage = self.active_overrides.get("inventory_shortage", False)
            worker_shortage = self.active_overrides.get("worker_shortage", False)
            demand_spike = self.active_overrides.get("demand_spike", False)
            network_failure = self.active_overrides.get("network_failure", False)
            gas_leakage = self.active_overrides.get("gas_leakage", False)

            # Update Warehouse first
            warehouse = self.state["warehouse"]
            if inventory_shortage:
                warehouse["raw_materials"] = max(0, warehouse["raw_materials"] - 200)
                warehouse["stamped_parts"] = max(0, warehouse["stamped_parts"] - 100)
            else:
                # Normal restocking & usage flow
                warehouse["raw_materials"] = min(warehouse["storage_capacity"], warehouse["raw_materials"] + random.randint(10, 30) - random.randint(10, 20))
                warehouse["stamped_parts"] = min(20000, warehouse["stamped_parts"] + random.randint(5, 15) - random.randint(5, 10))
                
            # Keep finished goods growing slowly
            if not power_outage and not emergency_shutdown and warehouse["raw_materials"] > 0:
                warehouse["finished_goods"] = min(25000, warehouse["finished_goods"] + random.randint(2, 6))

            # Update machines and components
            for key, val in self.state.items():
                if key == "warehouse":
                    continue
                
                # Base status setup
                status = "Normal"
                
                # Increments
                operating_hours_delta = 1.0 / 3600.0  # 1 second in hours
                val["operating_hours"] += operating_hours_delta

                # Health degradation (slow drop over time)
                health_decay = (val["operating_hours"] * 0.0001) + (random.uniform(0.0001, 0.0005))
                val["health"] = max(0.0, val["health"] - health_decay)

                # Flag maintenance warning if health is low
                if val["health"] < 40.0:
                    val["maintenance_status"] = "Maintenance_Required"
                    status = "Degraded"
                elif val["health"] < 70.0:
                    val["maintenance_status"] = "Scheduled"
                    status = "Degraded"
                else:
                    val["maintenance_status"] = "Good"

                # Check if specific machine has fault injected
                machine_overheating = self.active_overrides.get("machine_overheating") == key
                bearing_failure = self.active_overrides.get("bearing_failure") == key
                sensor_failure = self.active_overrides.get("sensor_failure") == key
                maintenance_delay = self.active_overrides.get("maintenance_delay") == key

                # System failures
                if power_outage:
                    val["status"] = "Offline"
                    val["rpm"] = 0.0
                    val["power_consumption"] = 0.0
                    val["current"] = 0.0
                    val["voltage"] = 0.0
                    val["vibration"] = 0.0
                    val["pressure"] = 0.0
                    val["efficiency"] = 0.0
                    val["noise"] = 40.0 # ambient factory noise
                    val["temperature"] = max(20.0, val["temperature"] - 0.5)
                    continue

                if emergency_shutdown:
                    val["status"] = "Offline"
                    val["rpm"] = 0.0
                    val["power_consumption"] = 0.0
                    val["current"] = 0.0
                    val["voltage"] = 220.0
                    val["vibration"] = 0.0
                    val["pressure"] = 0.0
                    val["efficiency"] = 0.0
                    val["noise"] = 45.0
                    val["temperature"] = max(20.0, val["temperature"] - 0.3)
                    continue

                if sensor_failure:
                    # Sensor outputs random garbage or static
                    val["status"] = "Degraded"
                    val["temperature"] = random.uniform(999.0, 9999.0) if random.random() < 0.1 else -1.0
                    val["rpm"] = 0.0
                    val["vibration"] = 99.9
                    val["noise"] = 120.0
                    val["health"] = 5.0
                    continue

                # Normal operating fluctuations
                temp_fluctuation = random.uniform(-0.3, 0.3)
                vibration_fluctuation = random.uniform(-0.05, 0.05)
                rpm_fluctuation = random.uniform(-10, 10)
                power_fluctuation = random.uniform(-0.1, 0.1)

                # Handle failure types
                if machine_overheating:
                    status = "Failed"
                    val["temperature"] += random.uniform(1.5, 3.5)
                    val["health"] = max(10.0, val["health"] - 0.5)
                    val["efficiency"] = max(20.0, val["efficiency"] - 0.8)
                    val["vibration"] += random.uniform(0.1, 0.3)
                elif bearing_failure:
                    status = "Failed"
                    val["vibration"] += random.uniform(0.2, 0.6)
                    val["noise"] += random.uniform(0.5, 1.2)
                    val["temperature"] += random.uniform(0.2, 0.6)
                    val["health"] = max(15.0, val["health"] - 0.4)
                    val["efficiency"] = max(40.0, val["efficiency"] - 0.5)
                elif maintenance_delay and val["health"] < 50.0:
                    status = "Degraded"
                    val["vibration"] += random.uniform(0.05, 0.15)
                    val["health"] = max(5.0, val["health"] - 0.1)
                
                # Apply multipliers based on demand spike
                demand_mult = 1.25 if demand_spike else 1.0
                if demand_spike and key in ["cutting", "drilling", "welding"]:
                    val["rpm"] = INITIAL_FACTORY_STATE[key]["rpm"] * 1.15
                    val["power_consumption"] = INITIAL_FACTORY_STATE[key]["power_consumption"] * 1.2
                    val["temperature"] += random.uniform(0.3, 0.8)
                    val["vibration"] += random.uniform(0.02, 0.08)

                # Reset normal metrics if state is normal
                if not machine_overheating and not bearing_failure and not sensor_failure:
                    # Let it gravitate back to baseline + fluctuations
                    base = INITIAL_FACTORY_STATE[key]
                    val["rpm"] = max(0.0, base["rpm"] * demand_mult + rpm_fluctuation if base["rpm"] > 0 else 0.0)
                    val["power_consumption"] = max(0.0, base["power_consumption"] * demand_mult + power_fluctuation if base["power_consumption"] > 0 else 0.0)
                    val["temperature"] = max(20.0, val["temperature"] + (base["temperature"] - val["temperature"]) * 0.1 + temp_fluctuation)
                    val["vibration"] = max(0.0, val["vibration"] + (base["vibration"] - val["vibration"]) * 0.1 + vibration_fluctuation)
                    val["noise"] = max(40.0, base["noise"] + random.uniform(-1.0, 1.0))
                    val["pressure"] = max(0.0, base["pressure"] + random.uniform(-0.1, 0.1))
                    val["voltage"] = 220.0 + random.uniform(-2.0, 2.0)
                    val["current"] = (val["power_consumption"] * 1000.0 / val["voltage"]) if val["voltage"] > 0 else 0.0

                # Resource/Supply chain bottleneck checks
                if inventory_shortage and key in ["cutting", "drilling", "welding", "packaging"]:
                    val["efficiency"] = max(0.0, val["efficiency"] - 2.0)
                    val["rpm"] = val["rpm"] * 0.2
                    status = "Degraded"
                
                if worker_shortage and key in ["assembly_line", "packaging", "loading_dock"]:
                    val["efficiency"] = max(30.0, val["efficiency"] - 1.5)
                    status = "Degraded"

                # Health effects
                if val["health"] < 20.0:
                    status = "Failed"
                    val["efficiency"] = max(10.0, val["efficiency"] - 1.0)
                    val["rpm"] = val["rpm"] * 0.1

                val["status"] = status

                # Increment production counts for active machinery
                if status in ["Normal", "Degraded"] and val.get("rpm", 0) > 0:
                    # Produce items
                    prod_rate = 1 if key in ["cutting", "drilling", "welding", "painting", "packaging"] else 0
                    if key == "assembly_line":
                        prod_rate = 1
                    if key == "conveyor":
                        prod_rate = 3
                    val["production_count"] += prod_rate

                # Accumulate energy usage
                val["energy_usage"] += (val["power_consumption"] / 3600.0)  # kW * hrs = kWh

                # Accumulate downtime
                if status == "Failed":
                    val["downtime"] += 1.0 / 60.0  # 1 second in minutes

            # If gas leak is injected, trigger safety alarm on welding & assembly line
            if gas_leakage:
                self.state["welding"]["status"] = "Failed"
                self.state["assembly_line"]["status"] = "Failed"
                self.state["welding"]["efficiency"] = 10.0
                self.state["assembly_line"]["efficiency"] = 10.0

    async def save_to_db(self):
        # Executed in a background thread or connection pool
        db: Session = SessionLocal()
        try:
            for key, val in self.state.items():
                if key == "warehouse":
                    continue
                # Update Machine record
                machine = db.query(Machine).filter(Machine.id == key).first()
                if not machine:
                    machine = Machine(id=key, name=val["name"])
                    db.add(machine)
                
                machine.status = val["status"]
                machine.temperature = val["temperature"]
                machine.rpm = val["rpm"]
                machine.power_consumption = val["power_consumption"]
                machine.current = val["current"]
                machine.voltage = val["voltage"]
                machine.pressure = val["pressure"]
                machine.vibration = val["vibration"]
                machine.noise = val["noise"]
                machine.humidity = val["humidity"]
                machine.health = val["health"]
                machine.operating_hours = val["operating_hours"]
                machine.production_count = val["production_count"]
                machine.efficiency = val["efficiency"]
                machine.energy_usage = val["energy_usage"]
                machine.downtime = val["downtime"]
                machine.maintenance_status = val["maintenance_status"]

                # Write history record every 5 steps
                if self.step_counter % 5 == 0:
                    history = TelemetryHistory(
                        machine_id=key,
                        temperature=val["temperature"],
                        rpm=val["rpm"],
                        power_consumption=val["power_consumption"],
                        current=val["current"],
                        voltage=val["voltage"],
                        pressure=val["pressure"],
                        vibration=val["vibration"],
                        noise=val["noise"],
                        humidity=val["humidity"],
                        health=val["health"],
                        efficiency=val["efficiency"],
                        production_count=val["production_count"]
                    )
                    db.add(history)
            
            db.commit()
        except Exception as e:
            db.rollback()
            logger.error(f"Error saving simulation telemetry to database: {e}")
        finally:
            db.close()

    async def run_loop(self):
        self.running = True
        logger.info("Simulation loop started.")
        while self.running:
            try:
                await self.update_state()
                await self.save_to_db()
                await self.broadcast_state()
            except Exception as e:
                logger.error(f"Error in simulation loop step: {e}")
            await asyncio.sleep(1.0)

    async def broadcast_state(self):
        # In a real environment we can broadcast to all WebSockets
        # We will collect active websockets in main.py and send the JSON representation of state
        payload = {
            "timestamp": datetime.now().isoformat(),
            "step": self.step_counter,
            "overrides": list(self.active_overrides.keys()),
            "state": self.state
        }
        
        # Filter out closed connections
        active_sockets = []
        for ws in self.websocket_connections:
            try:
                await ws.send_json(payload)
                active_sockets.append(ws)
            except Exception:
                # Socket disconnected, ignore it
                pass
        self.websocket_connections = active_sockets

    def stop(self):
        self.running = False
        logger.info("Simulation loop stopped.")

# Singleton instance
sim_engine = SimulationEngine()
