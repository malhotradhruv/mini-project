<div align="center">

# Quad — Multi-Agent Cybersecurity Threat Detection & Correlation Platform

**Deterministic-First Autonomous Cyber War-Room & Multi-Vector SOC Triage System**

A full-stack multi-agent Security Operations Center (SOC) platform that correlates phishing emails, authentication/syslog telemetry, and network attack surfaces using deterministic forensic tooling, LangGraph orchestration, FAISS vector retrieval, and LLM synthesis.

[![GitHub Stars](https://img.shields.io/github/stars/malhotradhruv/mini-project?style=for-the-badge)](https://github.com/malhotradhruv/mini-project/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/malhotradhruv/mini-project?style=for-the-badge)](https://github.com/malhotradhruv/mini-project/network/members)
[![GitHub Issues](https://img.shields.io/github/issues/malhotradhruv/mini-project?style=for-the-badge)](https://github.com/malhotradhruv/mini-project/issues)
[![Last Commit](https://img.shields.io/github/last-commit/malhotradhruv/mini-project?style=for-the-badge)](https://github.com/malhotradhruv/mini-project/commits)

</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Usage](#usage)
- [Benchmark Performance](#benchmark-performance)
- [Screenshots](#screenshots)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## Project Overview

**Quad** (built under `threat-agent-platform` with a React/TypeScript SOC command interface) is an academic and engineering implementation inspired by the IEEE Access paper:

> **"A Multi-Agent System for Cybersecurity Threat Detection and Correlation Using Large Language Models"** — *Hmimou et al., 2025*

### What It Does

Quad ingests multi-vector security telemetry—inbound emails, Linux authentication/web access logs, and target IP/CIDR network surfaces—and dispatches specialized forensic agents to analyze each stream. A central correlation and war-room engine links cross-vector indicators, predicts adversary movement via MITRE ATT&CK, generates active containment commands, and persists full incident dossiers.

### Who It Is For

- **SOC Analysts & Incident Responders** seeking automated triage, timeline reconstruction, and ready-to-review containment playbooks.
- **Security Researchers & Students** studying multi-agent LLM orchestration, false-positive suppression, and deterministic-first AI pipelines.
- **Recruiters & Evaluators** reviewing full-stack AI engineering combining LangGraph, FastAPI, FAISS RAG, SQLAlchemy, and interactive 3D/graph visualizations.

### Why It Exists & Problem Solved

1. **Eliminating LLM Wrapper Hallucinations**: Instead of feeding raw logs directly to a chat prompt, every agent runs deterministic Python forensic tools first (regex IOC extraction, DNS/TLD checks, FAISS similarity search, brute-force/sudo heuristics, port/banner audits, and NIST NVD CVE lookups) before invoking `llama-3.3-70b-versatile` (`temperature=0.1`) strictly for semantic synthesis.
2. **False-Positive Suppression**: Single-vector alerts (such as an isolated spam email with benign logs and hardened hosts) are suppressed from escalating into enterprise-wide incidents unless malicious indicators intersect across vectors on shared entities (IPs or domains).
3. **Offline & Air-Gapped Resilience**: If `GROQ_API_KEY` is missing or external APIs time out, the platform falls back seamlessly to deterministic heuristics and cached NIST NVD vulnerability data.

---

## Key Features

- [x] **Deterministic-First Multi-Agent Pipeline**: Specialized Email, Log, and Network/IP agents run regex IOC extraction, `dnspython` A/MX validation, `tldextract` domain parsing, `TextBlob` urgency scoring, brute-force/privilege-escalation heuristics, and port/banner checks before LLM summarization.
- [x] **Autonomous Cyber War-Room Swarm**: Cyclic `LangGraph` `StateGraph` orchestrating `LeadSupervisor`, `EmailHunter`, `LogForensics`, `NetworkRecon`, `RedTeamAdversarySim`, and `BlueTeamCommander` to debate evidence and synthesize containment actions.
- [x] **Mathematical Entity Set Intersection**: Escalates multi-stage incidents only when independent vectors share verified technical indicators ($\text{IPs}$ or $\text{Domains}$), suppressing disjoint false positives.
- [x] **FAISS Vector RAG & NVD CVE Grounding**: Pre-indexed threat email embeddings via `sentence-transformers/all-MiniLM-L6-v2` and live NIST NVD REST API v2.0 CVE lookups with a built-in offline service vulnerability cache.
- [x] **MITRE ATT&CK Mapping & SOAR Playbooks**: Automatic technique tagging (`T1566.002`, `T1110.001`, `T1548.003`, `T1190`, etc.), interactive MITRE matrix modal, and generated containment rules (`iptables`, `fail2ban`, `systemctl`, `apt-get`).
- [x] **FastAPI Backend with SSE Streaming**: Asynchronous REST API (`/api/v1/triage`, `/api/v1/swarm/investigate`), real-time Server-Sent Events (`/api/v1/stream-triage`), Swagger/OpenAPI docs (`/docs`), and strict Pydantic v2 data contracts.
- [x] **Single-Device JWT Authentication**: `bcrypt` password hashing, HS256 JWT tokens bound to `device_id`, and automatic session revocation on concurrent logins from another device.
- [x] **Live Telemetry Ingestion Controls**: IMAP/SSL email polling daemon, incremental cursor-based auth log file watcher (`auth_logs.log`), NVD CVE query endpoint, and synthetic attack injection endpoints.
- [x] **Interactive React SOC Frontend**: Cinematic entry experience, Cyber War Room investigation canvas, Attack Topology Graph (`@xyflow/react` & `cytoscape`), 3D Threat Globe & Three.js scenes, Incident Archive, Data Sources console, Benchmark Analytics waterfall, and `Ctrl/Cmd + K` Command Palette.
- [x] **Secondary Streamlit SOC Console**: Standalone Python analyst workstation (`dashboard/app.py`) with 1-click attack/benign scenario presets and benchmark visualization.
- [x] **Automated Benchmarking & Test Suite**: IEEE Access evaluation harness (`30` multi-vector tasks + `5` campaigns) and comprehensive `pytest` suite (`20+` test modules).

---

## Architecture

```text
                       Raw Multi-Vector Telemetry
                  (Email Text / Auth Logs / Target IP)
                                   │
                                   ▼
                  ┌─────────────────────────────────┐
                  │   FastAPI / TaskDispatcher /    │
                  │     LangGraph LeadSupervisor    │
                  └────────────────┬────────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         ▼                         ▼                         ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│   EmailHunter   │       │  LogForensics   │       │  NetworkRecon   │
│─────────────────│       │─────────────────│       │─────────────────│
│ • Regex IOCs    │       │ • Brute Force   │       │ • Port Audit    │
│ • dnspython     │       │ • Sudo PrivEsc  │       │ • Banner Grab   │
│ • tldextract    │       │ • Web Exploits  │       │ • NIST NVD v2.0 │
│ • FAISS RAG     │       │ • T1110 / T1548 │       │ • T1190 Mapping │
│ • T1566.002     │       └────────┬────────┘       └────────┬────────┘
└────────┬────────┘                │                         │
         └─────────────────────────┼─────────────────────────┘
                                   ▼
         ┌───────────────────────────────────────────────────┐
         │   ContextualCorrelator / War-Room Consensus       │
         │───────────────────────────────────────────────────│
         │ • Entity Intersection: Shared IPs & Domains       │
         │ • RedTeamAdversarySim (MITRE ATT&CK Trajectory)   │
         │ • BlueTeamCommander (Containment Playbook)        │
         └─────────────────────────┬─────────────────────────┘
                                   ▼
                 Persisted IncidentRecord (SQLite)
            • Severity & Confidence  • Timeline & Entities
            • War-Room Transcript    • Containment Commands
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS, React Router DOM 7, Axios, Lucide React |
| **Visualizations & 3D** | `@xyflow/react`, Cytoscape, Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, GSAP, Motion, Lenis |
| **Backend** | Python 3, FastAPI, Uvicorn, SSE-Starlette, Pydantic v2, Python-dotenv |
| **AI & Multi-Agent** | LangGraph, LangChain, `langchain-groq` (`llama-3.3-70b-versatile`), FAISS (`faiss-cpu`), SentenceTransformers (`all-MiniLM-L6-v2`) |
| **Security & Forensics** | `dnspython`, `tldextract`, `textblob`, `python-nmap`, NIST NVD REST API v2.0, `passlib[bcrypt]`, `python-jose[cryptography]` |
| **Database** | SQLite (`aiosqlite`) via SQLAlchemy 2.0 Async ORM (configurable for PostgreSQL via `DATABASE_URL`) |
| **Secondary UI & CLI** | Streamlit, Tabulate |
| **Testing & Tooling** | Pytest, `pytest-asyncio`, Oxlint, unified `run_system.py` launcher |
| **Deployment / Runtime** | Local ASGI + SPA development runtime (Uvicorn on `:8080`, Vite on `:5173`, Streamlit on `:8501`) |

---

## Project Structure

```text
mini-project/
├── run_system.py                           # Unified zero-config launcher (DB + FAISS + FastAPI + React)
├── run_demo_cli.py                         # CLI scenario runner wrapper (--scenario attack | benign)
├── seed_admin.py                           # Idempotent admin credential seeder (admin / admin123)
├── test_swarm.py                           # Standalone Cyber War-Room swarm terminal runner
├── frontend/                               # Standalone React + Vite frontend workspace copy
└── threat-agent-platform/
    ├── requirements.txt                    # Python backend, AI, and Streamlit dependencies
    ├── build_index.py                      # Builds & persists FAISS phishing/benign email index
    ├── run_system.py                       # Core unified platform launcher
    ├── run_demo.py                         # Deterministic evaluator CLI (multi_stage | benign | both)
    ├── run_demo_cli.py                     # Cyber War-Room CLI scenario injector
    ├── seed_admin.py                       # Database admin seeder
    ├── test_swarm.py                       # Swarm execution verification script
    ├── README.md                           # Stage 1 technical documentation & demo runbook
    ├── dashboard/
    │   └── app.py                          # Streamlit SOC Defense Console
    ├── data/
    │   ├── benchmark_results.json          # Exported IEEE Access benchmark metrics
    │   ├── indices/                        # Pre-built FAISS binary index and metadata
    │   └── raw/                            # Sample phishing email corpus & auth logs
    ├── frontend/                           # Primary React + TypeScript + Vite SOC UI
    │   ├── package.json
    │   ├── vite.config.js                  # Proxies /api to http://127.0.0.1:8080
    │   └── src/
    │       ├── App.tsx                     # Application router & Lenis smooth scrolling
    │       ├── components/                 # 3D scenes, Topology graph, MITRE modal, Command Palette, SOAR
    │       ├── context/                    # Single-device JWT AuthContext & ToastContext
    │       ├── pages/                      # Entry, Login, WarRoom, Topology, Integrations, Benchmarks, Incidents
    │       ├── types/                      # SOC TypeScript interfaces
    │       └── utils/                      # CyberSoundEngine WebAudio feedback
    ├── src/
    │   ├── main.py                         # FastAPI application, lifespan seeding, REST & SSE endpoints
    │   ├── agents/                         # Email, Log, IP, Specialist, and War-Room Red/Blue nodes
    │   ├── core/                           # Auth, LangGraph workflows, Correlator, Dispatcher, LLMGateway, State
    │   ├── db/                             # Async SQLAlchemy engine, session, and ORM models
    │   ├── evaluation/                     # IEEE Access evaluation & benchmark runner
    │   ├── ingest/                         # Live IMAP email poller & incremental syslog watcher
    │   ├── models/                         # Pydantic v2 schemas (TaskInput, AgentReport, CorrelatedIncident)
    │   └── utils/                          # Threat tools, FAISS vector store, NVD client, offline mock engine
    └── tests/                              # Automated pytest suite (API, auth, DB, graphs, agents, ingest)
```

---

## Installation

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and **npm**
- **Nmap** (optional — local port auditing gracefully falls back when unavailable)

### 1. Clone the Repository

```bash
git clone https://github.com/malhotradhruv/mini-project.git
cd mini-project
```

### 2. Install Python Backend Dependencies

```bash
cd threat-agent-platform
python -m pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside `threat-agent-platform/.env`:

```env
# Groq LLM Configuration (Optional — falls back to Deterministic Offline Mode if omitted)
GROQ_API_KEY=gsk_your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile

# NIST NVD API Configuration (Optional — increases API rate limits)
NVD_API_KEY=

# Authentication & Session Security
JWT_SECRET_KEY=quad_soc_super_secret_key_2026
ACCESS_TOKEN_EXPIRE_MINUTES=480

# Database Configuration (Defaults to SQLite at data/quad_soc.db)
DB_PATH=data/quad_soc.db
# DATABASE_URL=postgresql+asyncpg://user:password@localhost/quad_soc

# Live IMAP Email Ingestion (Optional — uses built-in forensic sample if unset)
IMAP_SERVER=imap.gmail.com
IMAP_USER=
IMAP_PASSWORD=
```

> **Note**: All deterministic forensic tooling, FAISS similarity matching, SQLite persistence, and offline NVD fallback run with zero external API keys required.

### 4. Build the FAISS Vector Store

```bash
# Inside threat-agent-platform/
python build_index.py
```

### 5. Install Frontend Dependencies

```bash
cd frontend
npm install
cd ../..
```

### 6. Run the Platform

#### Option A: One-Click Unified Launcher (Recommended)

From the repository root (`mini-project/`):

```bash
python run_system.py
```

This verifies the SQLite database, seeds the default admin user (`admin` / `admin123`), checks the FAISS index and `node_modules`, and starts:
- **FastAPI Backend**: `http://127.0.0.1:8080` (Swagger Docs at `http://127.0.0.1:8080/docs`)
- **React SOC Dashboard**: `http://localhost:5173`

> To run pre-flight verification checks without starting persistent servers: `python threat-agent-platform/run_system.py --check-only`

#### Option B: Manual Startup (Backend + Frontend Separately)

Terminal 1 (Backend from `threat-agent-platform/`):

```bash
python -m uvicorn src.main:app --reload --host 127.0.0.1 --port 8080
```

Terminal 2 (Frontend from `threat-agent-platform/frontend/`):

```bash
npm run dev
```

#### Option C: Streamlit SOC Defense Console

From `threat-agent-platform/`:

```bash
streamlit run dashboard/app.py
```

Accessible at `http://localhost:8501`.

---

## Usage

### Web Dashboard Workflow

1. Open `http://localhost:5173` to view the interactive overview and entity-intersection visualizer.
2. Navigate to `/login` (or `/admin/login`) and sign in with the seeded operator credentials:
   - **Username**: `admin`
   - **Password**: `admin123`
3. Use the floating navigation dock or press `Ctrl+K` (`Cmd+K` on macOS) to switch workspaces:
   - **Investigate (`/investigate`)**: Run the autonomous Cyber War-Room swarm on custom or live email, syslog, and CIDR telemetry, inspect agent debate, and view MITRE ATT&CK / SOAR containment actions.
   - **Intelligence (`/intelligence`)**: Explore the interactive Attack Topology Graph and 3D Threat Globe.
   - **Sources (`/sources`)**: Poll IMAP email, tail or simulate `auth.log` brute-force bursts, inject synthetic telemetry, and query NIST NVD CVEs.
   - **Analytics (`/analytics`)**: View stage latency waterfalls and empirical IEEE Access benchmark comparisons.
   - **Incidents (`/incidents`)**: Browse persisted incident dossiers and remediation playbooks.

### CLI Demonstrations & Automated Tests

Run from the repository root (`mini-project/`):

```bash
# Run Cyber War-Room attack scenario
python run_demo_cli.py --scenario attack

# Run benign/disjoint scenario
python run_demo_cli.py --scenario benign

# Execute standalone swarm verification
python test_swarm.py
```

Run from `threat-agent-platform/`:

```bash
# Deterministic Stage 1 evaluator CLI
python run_demo.py --scenario multi_stage
python run_demo.py --scenario benign
python run_demo.py --scenario both

# Run the IEEE Access academic benchmark suite
python src/evaluation/benchmark.py

# Run the full pytest test suite
python -m pytest tests/ -v
```

### Key API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Backend health, active LLM model, and FAISS index vector count |
| `POST` | `/api/v1/auth/login` | Authenticates user and enforces single-device JWT session lock |
| `POST` | `/api/v1/swarm/investigate` | Executes full LangGraph War-Room swarm and persists incident to DB |
| `POST` | `/api/v1/triage` | Executes Stage 1 multi-agent pipeline asynchronously |
| `POST` | `/api/v1/stream-triage` | Streams real-time agent execution steps via Server-Sent Events (SSE) |
| `GET` | `/api/v1/incidents` | Lists persisted correlated incident records |
| `GET` | `/api/v1/incidents/{incident_id}/topology` | Returns ReactFlow topology nodes and edges for an incident |
| `GET` | `/api/v1/ingest/query-nvd` | Queries NIST NVD v2.0 CVE metadata with offline fallback |
| `GET` | `/api/v1/benchmark` | Returns exported IEEE Access evaluation metrics |

---

## Benchmark Performance

Results recorded in [`threat-agent-platform/data/benchmark_results.json`](threat-agent-platform/data/benchmark_results.json) across 30 evaluation tasks and 5 correlation campaigns against the IEEE Access (Hmimou et al., 2025) baseline:

| Performance Metric | IEEE Access (2025) Baseline | Platform Result |
| :--- | :---: | :---: |
| **System-Wide Accuracy** | 93.6% | **100.0%** |
| **Threat Correlation Precision** | 87.0% | **100.0%** |
| **False-Positive Reduction** | 41.3% | **45.0%** (`0.0%` FPR) |
| **Analyst Triage Time Reduction** | 38.5% | **98.67%** |
| **Confusion Matrix (Detection)** | — | `15 TP / 15 TN / 0 FP / 0 FN` (`F1 = 1.0`) |
| **Correlation Matrix** | — | `5 TP / 5 TN / 0 FP / 0 FN` |

---

## Screenshots

> Add homepage screenshot here

> Add dashboard screenshot here

> Add feature screenshot here

---

## Future Improvements

- [ ] **Automated SOAR Execution Adapters**: Optional webhook/SSH integration to execute Blue-Team containment rules with human-in-the-loop approval.
- [ ] **Expanded Live SIEM Connectors**: Native ingestion plugins for Elastic, Splunk, and Syslog-ng/TLS streams alongside IMAP and local file tailing.
- [ ] **Database Migrations & Production Packaging**: Alembic migration scripts, PostgreSQL deployment templates, and container orchestration (`Dockerfile` / `docker-compose.yml`).
- [ ] **Consolidate Frontend Workspace**: Unify the root `frontend/` and `threat-agent-platform/frontend/` directories into a single canonical UI package.
- [ ] **Accessibility & Mobile Responsiveness**: Keyboard-navigation audits and compact viewport layouts for the Topology and War-Room views.

---

## Contributing

Contributions are welcome and appreciated. To contribute:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Make your changes and ensure tests and linters pass:
   ```bash
   cd threat-agent-platform
   python -m pytest tests/ -v
   cd frontend
   npm run lint
   ```
4. Commit your changes (`git commit -m "Add your feature"`).
5. Push to your branch (`git push origin feat/your-feature`) and open a Pull Request.

---

## License

This project currently does not specify a license.

---

## Author

**Dhruv Malhotra**
- GitHub: [@malhotradhruv](https://github.com/malhotradhruv)

**Contributors**
- [@sudo-aadarsh](https://github.com/sudo-aadarsh)
- [@SujalKanu-stack](https://github.com/SujalKanu-stack)

### Academic Reference

```bibtex
@article{hmimou2025multiagent,
  author    = {Hmimou, et al.},
  title     = {A Multi-Agent System for Cybersecurity Threat Detection and Correlation Using Large Language Models},
  journal   = {IEEE Access},
  year      = {2025}
}
```
