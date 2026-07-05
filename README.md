# Autonomous Multi-Agent AI Digital Twin Platform

This platform is a production-grade, microservice-based Industry 4.0 Digital Twin that simulates and intelligently manages an industrial manufacturing factory floor using Agentic AI. 

## System Architecture

The platform separates concerns across a microservices stack:
- **Frontend**: Vite + React (TypeScript) + TailwindCSS + React Flow + Recharts.
- **Backend**: FastAPI + SQLAlchemy + PostgreSQL + Redis + WebSockets.
- **AI Layer**: Unsupervised Isolation Forest, Random Forest classifiers, XGBoost failure prediction, and statistical LSTM/Prophet curve forecasters.
- **Multi-Agent Orchestrator**: Circular delegation flow coordinated by a CEO Agent:
  CEO -> Planner -> Monitoring -> Production -> Inventory -> Energy -> Maintenance -> Safety -> Forecast -> Simulation -> Reflection -> CEO

---

## Folder Structure

```text
digital-twin-platform/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py (FastAPI endpoints, websocket hub, seeds)
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models/ (Machine, Incident, AgentDecision, Report tables)
│   │   ├── schemas/ (Pydantic validation layers)
│   │   ├── simulation/ (Factory states and background telemetry updates)
│   │   ├── ml/ (Isolation Forest, Random Forest, XGBoost and stats forecast models)
│   │   └── agents/ (CEO Orchestrator, Planner, Monitoring, pdm, safety, etc.)
│   └── tests/ (Pytest test suite)
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── tailwind.config.js
    └── src/
        ├── App.tsx (Live route state and websocket triggers)
        ├── main.tsx
        ├── index.css
        ├── components/ (FactoryFloor, AgentNetwork, ChatInterface, ControlPanel)
        └── pages/ (Overview, Machines, Production, Energy, Reports, Settings)
```

---

## Multi-Agent Workflow

```mermaid
graph TD
    User([User Goal Input]) --> CEO[CEO Agent]
    CEO --> Planner[Planner Agent]
    Planner --> Monitoring[Monitoring Agent]
    Monitoring --> Production[Production Agent]
    Production --> Inventory[Inventory Agent]
    Inventory --> Energy[Energy Agent]
    Energy --> Maintenance[Maintenance Agent]
    Maintenance --> Safety[Safety Agent]
    Safety --> Forecast[Forecast Agent]
    Forecast --> Simulation[Simulation Agent]
    Simulation --> Reflection[Reflection Agent]
    Reflection --> CEO
    CEO --> FinalRecommendation[Final Decision Broadcast]
```

---

## Setup & Execution

### Prerequisites
- Docker & Docker Desktop running on the system
- Node.js (for optional direct running)
- Python 3.10+ (for optional direct running)

### Running with Docker Compose
Run the following command from the root `digital-twin-platform/` directory:

```bash
docker-compose up --build
```

Access the interfaces:
- **Frontend Dashboard**: `http://localhost:3000`
- **FastAPI OpenAPI docs**: `http://localhost:8000/docs`

### Standalone Local Execution (Developer Mode)

If you wish to run the backend and frontend separately without Docker:

1. **Start the Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```
   *(Backend will automatically detect that no PostgreSQL database is connected and gracefully fall back to a local `digital_twin.db` SQLite database).*

2. **Start the Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Verifying with Tests
To verify all models and simulation pipelines, run the backend Pytest suite:

```bash
cd backend
pytest
```
