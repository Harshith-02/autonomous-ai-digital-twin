import asyncio
import logging
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from app.config import settings
from app.database import engine, Base, get_db
from app.models import Machine, Incident, AgentDecision, Report, TelemetryHistory
from app.schemas import GoalRequest, WhatIfRequest, WhatIfResponse, IncidentResponse
from app.simulation import sim_engine

# Setup logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("main")

# Create tables
try:
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables initialized successfully.")
except Exception as e:
    logger.error(f"Error initializing database tables: {e}")

app = FastAPI(title=settings.PROJECT_NAME)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Background task reference
sim_task = None

@app.on_event("startup")
async def startup_event():
    global sim_task
    # Populate initial machine entries in DB if not already present
    db = next(get_db())
    try:
        from app.simulation import INITIAL_FACTORY_STATE
        for key, val in INITIAL_FACTORY_STATE.items():
            if key == "warehouse":
                continue
            machine = db.query(Machine).filter(Machine.id == key).first()
            if not machine:
                machine = Machine(
                    id=key,
                    name=val["name"],
                    status=val["status"],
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
                    operating_hours=val["operating_hours"],
                    production_count=val["production_count"],
                    efficiency=val["efficiency"],
                    energy_usage=val["energy_usage"],
                    downtime=val["downtime"],
                    maintenance_status=val["maintenance_status"]
                )
                db.add(machine)
        db.commit()
    except Exception as e:
        db.rollback()
        logger.error(f"Error seeding initial machine states: {e}")
    finally:
        db.close()

    # Start simulation loop in background
    sim_task = asyncio.create_task(sim_engine.run_loop())
    logger.info("Background simulation task launched.")

@app.on_event("shutdown")
async def shutdown_event():
    sim_engine.stop()
    if sim_task:
        sim_task.cancel()
        try:
            await sim_task
        except asyncio.CancelledError:
            pass
    logger.info("Background simulation task shut down.")

# --- WebSockets Endpoint ---
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    sim_engine.websocket_connections.append(websocket)
    logger.info("New WebSocket client connected.")
    try:
        # Keep connection open
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected.")
    finally:
        if websocket in sim_engine.websocket_connections:
            sim_engine.websocket_connections.remove(websocket)

# --- Telemetry & Machine APIs ---
@app.get("/api/machines")
def get_machines(db: Session = Depends(get_db)):
    # Read live values from database
    machines = db.query(Machine).all()
    # Also attach warehouse data from engine's live state
    warehouse_data = sim_engine.state.get("warehouse", {})
    return {
        "machines": machines,
        "warehouse": warehouse_data
    }

@app.get("/api/machines/{machine_id}")
def get_machine(machine_id: str, db: Session = Depends(get_db)):
    machine = db.query(Machine).filter(Machine.id == machine_id).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Machine not found")
    return machine

@app.get("/api/machines/{machine_id}/history")
def get_machine_history(machine_id: str, limit: int = 50, db: Session = Depends(get_db)):
    history = db.query(TelemetryHistory)\
        .filter(TelemetryHistory.machine_id == machine_id)\
        .order_by(TelemetryHistory.timestamp.desc())\
        .limit(limit)\
        .all()
    # Reverse so it flows chronologically left-to-right
    return list(reversed(history))

# --- Incidents API ---
@app.get("/api/incidents")
def get_incidents(db: Session = Depends(get_db)):
    incidents = db.query(Incident).order_by(Incident.timestamp.desc()).limit(50).all()
    return incidents

# --- Simulation Controls API ---
@app.post("/api/simulation/inject")
def inject_failure(data: Dict[str, Any]):
    failure_type = data.get("type") # machine_overheating, bearing_failure, power_outage, etc.
    machine_id = data.get("machine_id") # e.g. "cutting"
    
    if failure_type in ["machine_overheating", "bearing_failure", "sensor_failure", "maintenance_delay"]:
        if not machine_id:
            raise HTTPException(status_code=400, detail="machine_id required for this override")
        sim_engine.set_override(failure_type, machine_id)
        
        # Log incident
        db = next(get_db())
        try:
            desc = f"Injected fault: {failure_type.replace('_', ' ').title()} on {machine_id.upper()}."
            inc = Incident(
                machine_id=machine_id,
                type=failure_type,
                severity="Critical" if failure_type in ["machine_overheating", "bearing_failure"] else "Warning",
                description=desc,
                resolved=False
            )
            db.add(inc)
            db.commit()
        finally:
            db.close()
    
    elif failure_type in ["power_outage", "emergency_shutdown", "inventory_shortage", "worker_shortage", "demand_spike", "gas_leakage", "network_failure"]:
        sim_engine.set_override(failure_type, True)
        
        # Log system-wide incident
        db = next(get_db())
        try:
            desc = f"Injected plant-wide status: {failure_type.replace('_', ' ').title()}."
            inc = Incident(
                machine_id="plant",
                type=failure_type,
                severity="Critical" if failure_type in ["power_outage", "emergency_shutdown", "gas_leakage"] else "Warning",
                description=desc,
                resolved=False
            )
            db.add(inc)
            db.commit()
        finally:
            db.close()
            
    else:
        raise HTTPException(status_code=400, detail="Invalid failure type")
        
    return {"status": "success", "active_overrides": list(sim_engine.active_overrides.keys())}

@app.post("/api/simulation/resolve")
def resolve_failures(db: Session = Depends(get_db)):
    # Clear overrides in engine
    sim_engine.clear_all_overrides()
    
    # Mark all unresolved incidents as resolved
    unresolved = db.query(Incident).filter(Incident.resolved == False).all()
    for inc in unresolved:
        inc.resolved = True
        inc.resolved_at = datetime.now()
        inc.root_cause = "Autonomous maintenance dispatch completed."
        inc.recommendation = "Normal operating conditions restored."
    db.commit()
    
    return {"status": "success", "resolved_count": len(unresolved)}

# --- AI Agents & Decisions APIs ---
# We will import the orchestrator module shortly.
# For now, let's define stub routes that link directly to the orchestrator.
@app.post("/api/agents/goal")
async def trigger_goal(req: GoalRequest, db: Session = Depends(get_db)):
    from app.agents.orchestrator import run_agent_workflow
    try:
        result = await run_agent_workflow(req.goal, db)
        return result
    except Exception as e:
        logger.error(f"Error in agent workflow: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/agents/decisions")
def get_decisions(db: Session = Depends(get_db)):
    decisions = db.query(AgentDecision).order_by(AgentDecision.timestamp.desc()).limit(20).all()
    return decisions

@app.post("/api/agents/whatif", response_model=WhatIfResponse)
def trigger_what_if(req: WhatIfRequest):
    from app.agents.what_if import run_what_if_analysis
    result = run_what_if_analysis(req)
    return result

# --- Reporting APIs ---
@app.post("/api/reports/generate")
def generate_report(data: Dict[str, Any], db: Session = Depends(get_db)):
    report_type = data.get("type", "Daily") # Daily, Weekly, Monthly, Maintenance, Energy, Inventory, Production
    from app.agents.reporting import generate_report_pdf
    
    report_record = generate_report_pdf(report_type, db)
    return report_record

@app.get("/api/reports")
def get_reports(db: Session = Depends(get_db)):
    reports = db.query(Report).order_by(Report.timestamp.desc()).limit(20).all()
    return reports

@app.get("/api/reports/{report_id}/download")
def download_report(report_id: int, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report or not report.pdf_path:
        raise HTTPException(status_code=404, detail="Report PDF not found")
    
    import os
    if not os.path.exists(report.pdf_path):
        raise HTTPException(status_code=404, detail="PDF file does not exist on disk")
        
    return FileResponse(
        path=report.pdf_path,
        media_type="application/pdf",
        filename=os.path.basename(report.pdf_path)
    )
