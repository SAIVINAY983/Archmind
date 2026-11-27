# ArchMind – AI-Powered Software Architecture Design Platform

[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.2-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.2-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React Flow](https://img.shields.io/badge/@xyflow/react-12.0-FF4088?logo=react&logoColor=white)](https://reactflow.dev/)
[![Gemini API](https://img.shields.io/badge/Google_Gemini-2.5_Flash-8E75B2?logo=google&logoColor=white)](https://ai.google.dev/)
[![OpenAI API](https://img.shields.io/badge/OpenAI-GPT--4o--mini-412991?logo=openai&logoColor=white)](https://openai.com/)

> ArchMind is an AI-powered full-stack platform that transforms natural-language software requirements into structured software architecture designs, interactive diagrams, database schemas, API specifications, and engineering documentation.

---

## Quick Links

- **Live Demo:** [https://archmind-39iv2cndx-saivinay983-projects.vercel.app](https://archmind-39iv2cndx-saivinay983-projects.vercel.app)
- **GitHub Repository:** [https://github.com/SAIVINAY983/Archmind](https://github.com/SAIVINAY983/Archmind)
- **Local Dev Server:** Frontend at `http://localhost:5566`, Backend API at `http://localhost:5000`

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Implemented Features](#implemented-features)
4. [Technology Stack](#technology-stack)
5. [Repository Structure](#repository-structure)
6. [Installation & Setup](#installation--setup)
7. [Environment Variables](#environment-variables)
8. [Usage Guide](#usage-guide)
9. [API Documentation](#api-documentation)
10. [Security Considerations](#security-considerations)
11. [Screenshots & Visual Preview](#screenshots--visual-preview)
12. [Roadmap](#roadmap)
13. [Contributing](#contributing)
14. [License](#license)

---

## Project Overview

Designing modern distributed systems traditionally requires toggling between whiteboard tools, drawing packages, requirement docs, and database modeling software. ArchMind unifies this entire workflow into an intelligent, AI-assisted workspace.

### The Problem It Solves

- **Whiteboard Disconnect:** Diagramming software produces static images disconnected from actual schemas, OpenAPI definitions, or cloud code.
- **Requirement Ambiguity:** Natural language product requirements often leave out caching layers, rate limiting, and failure modes.
- **Manual Overhead:** Writing High-Level Designs (HLD), Low-Level Designs (LLD), database migrations, and cloud provisioning scripts manually takes days.

### How ArchMind Helps

ArchMind translates raw requirements into full-tier architecture blueprints through a continuous pipeline:

```
User Requirements ➔ AI Analysis ➔ Architecture Generation ➔ Interactive Visualization ➔ Engineering Documentation
```

1. **User Requirements:** Enter functional and non-functional requirements in plain English.
2. **AI Analysis:** Requirements Analyzer extracts entities, scale targets, protocols, and storage tiers.
3. **Architecture Generation:** Multi-model AI synthesizes microservices, gateways, caches, databases, and dependencies.
4. **Interactive Visualization:** Renders an interactive, auto-aligned canvas powered by React Flow with custom nodes, handles, and protocols.
5. **Engineering Documentation:** Generates HLD/LLD docs, OpenAPI 3.0 JSON, SQL schemas, Dockerfiles, and multi-cloud Terraform scripts.

---

## System Architecture

ArchMind utilizes a decoupled client-server architecture with an AI Provider Manager featuring automatic failover and standardized JSON schema validation.

```mermaid
flowchart TD
    User([Software Architect / Developer]) -->|HTTPS / UI Interaction| Frontend[React 19 Frontend + Vite]
    Frontend -->|JWT Authenticated REST API| Backend[Node.js + Express 5 Backend]
    
    subgraph Security & Session
        Backend --> AuthMiddleware[JWT Auth Middleware]
        AuthMiddleware --> UserAuth[(User Auth / bcryptjs)]
    end

    subgraph AI Intelligence Layer
        Backend --> AIProviderManager[AI Provider Manager]
        AIProviderManager -->|Primary Model| Gemini[Google Gemini 2.5 Flash]
        AIProviderManager -->|Automatic Fallback| OpenAI[OpenAI GPT-4o-mini]
        Gemini --> ResponseValidator[Schema Parser & Normalizer]
        OpenAI --> ResponseValidator
    end

    subgraph Storage & Persistence
        Backend --> MongoDB[(MongoDB Atlas)]
        MongoDB --> History[Architecture History & Versioning]
        MongoDB --> Artifacts[Project Artifacts & Conversations]
    end

    subgraph Architecture Studio Outputs
        ResponseValidator --> Canvas[Interactive React Flow Canvas]
        ResponseValidator --> Docs[HLD / LLD Markdown Documents]
        ResponseValidator --> Schemas[Database Schemas & REST APIs]
        ResponseValidator --> CloudEngine[Multi-Cloud Cost & Terraform]
    end

    Canvas --> Frontend
    Docs --> Frontend
    Schemas --> Frontend
    CloudEngine --> Frontend
```

### Component Responsibilities

- **Frontend Client (`/frontend`):** Single-page application built on React 19, Tailwind CSS, and Framer Motion. Handles routing, canvas interactions, node dragging/connecting, validation dashboards, and artifact downloads.
- **Backend Service (`/backend`):** REST API powered by Express 5. Implements JWT authentication, rate-safe AI streaming, request validation, and database operations.
- **AI Synthesis Engine (`/backend/services`):** Multi-stage synthesis managing requirements extraction, architecture scoring, component improvement, code scaffolding, and multi-cloud mapping.
- **Database (`MongoDB Atlas`):** Stores user credentials, generational snapshots, version trees, assistant chat histories, and cloud configurations.

---

## Implemented Features

Every feature listed below is verified and functioning in the current codebase:

### 1. AI Architecture Synthesis
- **Natural-Language Prompting:** Ingests complex software requirements and user stories.
- **Multi-Tier Decomposition:** Automatically separates Frontend, API Gateway, Services, Caching, Databases, and External Integrations.
- **Multi-Model Orchestrator:** Uses Google Gemini 2.5 Flash as primary inference with OpenAI fallback, timeout protection, and JSON schema sanitization.

### 2. Interactive React Flow Canvas
- **Custom Architecture Nodes:** Color-coded node headers with protocol badges (`HTTPS`, `gRPC`, `TCP`, `AMQP`).
- **Drag, Pan & Zoom:** Full canvas manipulation with minimap and background grid controls.
- **One-Click Auto-Align Layout:** Automatically organizes nodes into logical horizontal tiers with collision-free spacing.
- **PNG Diagram Export:** Direct export of high-resolution canvas diagrams via `html-to-image`.

### 3. Engineering Documentation & Specifications
- **High-Level Design (HLD):** Component responsibilities, protocols, infrastructure requirements.
- **Low-Level Design (LLD):** Design patterns, tech stack recommendations, error handling, and protocol specs.
- **Database Schema Generation:** Full SQL/relational schemas with tables, columns, primary keys, and index recommendations.
- **REST API Specifications:** Detailed endpoints with HTTP methods, paths, authentication flags, status codes, and request bodies.

### 4. Architecture Intelligence & Scoring (Phase 1)
- **Requirement Analysis Panel:** Extracts functional scope, user scale, and throughput prior to generation.
- **Validation Engine:** Checks for common design flaws (missing databases, orphaned nodes, single points of failure).
- **Architecture Scorer:** Evaluates system design across Scalability, Reliability, Security, and Maintainability (0–100 score).
- **Design Alternatives:** Generates trade-off comparisons (e.g., Event-driven vs. Monolith, SQL vs. NoSQL).

### 5. Canvas Editing & Version Control (Phase 2)
- **Canvas Persistence:** Saves updated node positions, custom connections, and metadata.
- **Version History Tree:** Creates named versions with rollback and restoration capabilities.
- **Component Improver:** Enhances individual microservices or database nodes on demand.

### 6. Context-Aware AI Assistant (Phase 3)
- **Engineering Chat Panel:** Conversational AI that references current architecture state.
- **Impact Analysis Modal:** Evaluates the ripple effects of proposed system modifications before applying them.
- **Security & Bottleneck Reviewers:** Dedicated AI inspectors identifying latency bottlenecks and vulnerability risks.

### 7. Developer Artifacts & Code Generation (Phase 4)
- **OpenAPI 3.0 Generator:** Complete downloadable OpenAPI JSON specifications.
- **Database Script Generator:** Multi-dialect SQL output (PostgreSQL, MySQL, SQLite).
- **Docker & Compose:** Multi-container `Dockerfile` and `docker-compose.yml` generation.
- **ADR Generator:** Automated Architecture Decision Records (ADR) in Markdown.
- **ZIP Export:** Packages full projects into a single downloadable archive.

### 8. Cloud Intelligence & Multi-Cloud Planning (Phase 5)
- **Cloud Service Mapper:** Maps generic architecture components to native AWS, Azure, and GCP services.
- **Monthly Cost Estimator:** Estimates monthly and annual operating costs across compute, database, and egress.
- **Multi-Cloud Comparison Engine:** Compares AWS vs. Azure vs. GCP pricing and latency trade-offs.
- **Terraform HCL Generator:** Produces production-ready Terraform scripts for the selected cloud provider.

### 9. Modern SaaS Workspace & Dashboard
- **11-Section Landing Page:** Hero showcase, live canvas mock, feature cards, timeline, tech stack, FAQ, and CTA.
- **Modern Authentication:** 2-column Login & Registration layouts with password strength analyzer and session persistence.
- **Upgraded Dashboard:** Collapsible sidebar, global project search, curated starter templates, and workspace metrics.

---

## Technology Stack

Verified against [`package.json`](file:///c:/Users/saivi/OneDrive/Documents/ArchMind/package.json), [`backend/package.json`](file:///c:/Users/saivi/OneDrive/Documents/ArchMind/backend/package.json), and [`frontend/package.json`](file:///c:/Users/saivi/OneDrive/Documents/ArchMind/frontend/package.json):

### Frontend
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^19.2.4` | Core UI library |
| `vite` | `^8.0.4` | High-performance build tool & dev server |
| `@xyflow/react` | `^12.0.0` | Interactive node graph and diagramming canvas |
| `tailwindcss` | `^4.2.2` | Utility-first styling engine |
| `framer-motion` | `^12.38.0` | Motion graphics and layout transitions |
| `lucide-react` | `^1.8.0` | Iconography suite |
| `axios` | `^1.15.0` | HTTP client with bearer token interceptors |
| `html-to-image` | `^1.11.13` | Canvas PNG export rasterizer |
| `react-router-dom` | `^7.14.0` | Client-side routing and protected routes |

### Backend
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `node.js` | `20.x` / `22.x` | JavaScript runtime environment |
| `express` | `^5.2.1` | REST API application framework |
| `mongoose` | `^9.4.1` | MongoDB Object Data Modeling (ODM) |
| `jsonwebtoken` | `^9.0.3` | Signed token authentication |
| `bcryptjs` | `^2.4.3` | Salted password hashing |
| `cors` | `^2.8.6` | Cross-Origin Resource Sharing |
| `dotenv` | `^17.4.1` | Environment variable loader |
| `express-validator` | `^7.3.2` | Request body validation middleware |

### AI Providers
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `@google/generative-ai` | `^0.24.1` | Official SDK for Google Gemini 2.5 Flash |
| `openai` | `^6.34.0` | Official SDK for OpenAI GPT-4o-mini |

---

## Repository Structure

```text
ArchMind/
├── backend/
│   ├── models/
│   │   ├── ArchitectureVersion.js     # Version history snapshots
│   │   ├── CloudArchitecture.js       # Cloud provider mappings & costs
│   │   ├── Conversation.js            # AI Assistant chat sessions
│   │   ├── Generation.js              # Primary architecture generation model
│   │   ├── ProjectArtifact.js         # Exported developer code artifacts
│   │   └── User.js                    # User account schema with bcrypt
│   ├── routes/
│   │   ├── architecture.js            # Validation, scoring, canvas routes
│   │   ├── assistant.js               # AI engineering assistant chat
│   │   ├── auth.js                    # User signup and login
│   │   ├── cloud.js                   # Multi-cloud Terraform & cost routes
│   │   ├── developer.js               # OpenAPI, SQL, Docker, ZIP export
│   │   └── generate.js                # Core architecture generation
│   ├── services/
│   │   ├── adrGenerator.js            # Architecture Decision Record builder
│   │   ├── aiProviderManager.js       # Multi-model orchestrator & fallback
│   │   ├── architectureGenerator.js   # Prompt to architecture synthesis
│   │   ├── architectureScorer.js      # Metric scoring (0-100)
│   │   ├── architectureValidator.js   # Anti-pattern & flaw checker
│   │   ├── cloudCostEstimator.js      # Monthly cloud pricing calculator
│   │   ├── cloudServiceMapper.js      # AWS/Azure/GCP component mapping
│   │   ├── engineeringAssistant.js    # Context-aware chat intelligence
│   │   ├── openApiGenerator.js        # OpenAPI 3.0 specification builder
│   │   ├── requirementAnalyzer.js     # Natural language entity extractor
│   │   └── terraformGenerator.js      # Multi-cloud HCL Terraform scripts
│   ├── middleware/
│   │   └── auth.js                    # JWT verification middleware
│   ├── .env.example                   # Backend environment template
│   ├── package.json                   # Backend dependencies and scripts
│   └── server.js                      # Express server entry point (Port 5000)
│
├── frontend/
│   ├── src/
│   │   ├── assets/                    # Image assets (hero.png)
│   │   ├── components/
│   │   │   ├── architecture/          # Panels: Score, Validation, Status
│   │   │   ├── assistant/             # AI Assistant modal and chat panels
│   │   │   ├── auth/                  # Shared auth layout, inputs, alerts
│   │   │   ├── cloud/                 # Multi-cloud cost, comparison, canvas
│   │   │   ├── dashboard/             # Sidebar, Header, Overview, Projects
│   │   │   ├── developer/             # OpenAPI, Code preview, File tree
│   │   │   ├── editor/                # React Flow custom nodes, toolbar
│   │   │   ├── landing/               # 11-section landing page components
│   │   │   ├── DiagramBoard.jsx       # Main interactive architecture canvas
│   │   │   └── HistorySidebar.jsx     # Saved generations sidebar
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx          # Studio workspace & view switcher
│   │   │   ├── Landing.jsx            # SaaS Landing page
│   │   │   ├── Login.jsx              # 2-column authentication page
│   │   │   └── Signup.jsx             # 2-column registration page
│   │   ├── services/
│   │   │   └── api.js                 # Axios instance with auth interceptors
│   │   ├── App.jsx                    # Route configuration & PrivateRoute
│   │   └── main.jsx                   # Application DOM entry point
│   ├── .env.example                   # Frontend environment template
│   ├── index.html                     # HTML5 entry with metadata
│   ├── package.json                   # Frontend dependencies and scripts
│   └── vite.config.js                 # Vite dev server configuration (Port 5566)
│
├── package.json                       # Monorepo root scripts & test runners
├── start-localhost.bat                # Windows 1-click launcher for frontend & backend
├── start-localhost.ps1                # PowerShell launcher script
├── push-to-github.bat                 # Automated GitHub commit & push script
├── push-to-github.ps1                 # PowerShell GitHub helper script
├── .gitignore                         # Git exclusion rules (.env, node_modules)
└── README.md                          # Project documentation
```

---

## Installation & Setup

### Prerequisites

- **Node.js:** v18.0.0 or higher (v20.x or v22.x recommended)
- **npm:** v9.0.0 or higher
- **MongoDB:** A local MongoDB instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster connection
- **AI Credentials:** An API key from [Google AI Studio (Gemini)](https://aistudio.google.com/) or [OpenAI](https://platform.openai.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/SAIVINAY983/Archmind.git
cd ArchMind
```

### 2. Configure Backend Environment

Navigate to the `backend/` folder and create your `.env` file from the provided example:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your preferred credentials:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/archmind?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

Install backend dependencies:

```bash
npm install
```

### 3. Configure Frontend Environment

Navigate to the `frontend/` folder:

```bash
cd ../frontend
cp .env.example .env
```

Install frontend dependencies:

```bash
npm install
```

*(Note: Vite automatically proxies `/api` requests to `http://localhost:5000` during development via `vite.config.js`).*

### 4. Running the Application

You can start both frontend and backend concurrently or separately:

#### Method A: One-Click Windows Launcher
Run the root batch file:
```cmd
.\start-localhost.bat
```
Or run the PowerShell script:
```powershell
.\start-localhost.ps1
```

#### Method B: Manual Startup

**Terminal 1 (Backend API):**
```bash
cd backend
npm run dev
# Running on http://localhost:5000
```

**Terminal 2 (Frontend Client):**
```bash
cd frontend
npm run dev
# Running on http://localhost:5566
```

Open your browser and navigate to **`http://localhost:5566`**.

---

## Environment Variables

### Backend Configuration (`backend/.env`)

| Variable | Description | Required | Default / Example |
| :--- | :--- | :---: | :--- |
| `PORT` | Local port for Express API | No | `5000` |
| `MONGO_URI` | MongoDB Atlas or local MongoDB connection URI | **Yes** | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key used for signing JSON Web Tokens | **Yes** | `custom_random_secret_string` |
| `GEMINI_API_KEY` | Google Gemini API Key for primary architecture inference | **Yes** *(or OpenAI)* | `AIzaSy...` |
| `OPENAI_API_KEY` | OpenAI API Key for fallback architecture inference | Optional | `sk-proj-...` |

### Frontend Configuration (`frontend/.env`)

| Variable | Description | Required | Default / Example |
| :--- | :--- | :---: | :--- |
| `VITE_API_URL` | Explicit backend URL for production or remote servers | Optional | Defaults to local `/api` proxy |

---

## Usage Guide

### Step 1: Account Creation & Login
- Visit `http://localhost:5566` and click **Get Started** or navigate to `/signup`.
- Register an account with your Name, Email, and Password (minimum 6 characters).
- Password strength is calculated dynamically on the client side.

### Step 2: Architecture Studio Workspace
- From the Dashboard, click **New Architecture Design** or choose one of the curated starter templates (*Microservices E-Commerce*, *Fintech Ledger*, *RAG AI*, etc.).
- Enter your software requirements in plain English.
- Click **Analyze Requirements** to inspect the extracted architectural tiers.

### Step 3: Architecture Generation & Visualization
- Click **Generate Design**.
- ArchMind streams and validates the system topology in under 40 seconds.
- Interact with the canvas: drag components, zoom into microservices, and click **Auto-Align** for a neat horizontal layout.

### Step 4: Inspect Engineering Specifications
- **HLD & LLD:** Review design patterns and service contracts.
- **Database Schema:** Check relational tables, column data types, and primary/foreign keys.
- **REST APIs:** Inspect HTTP methods, authentication flags, request bodies, and response codes.
- **Developer Outputs:** Export OpenAPI 3.0 JSON, SQL creation scripts, Docker Compose files, or download the full project ZIP.
- **Cloud Intelligence:** Review AWS/Azure/GCP cost estimations and download generated Terraform scripts.

---

## API Documentation

All protected endpoints require the HTTP header: `Authorization: Bearer <token>`.

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint | Auth | Description | Payload |
| :--- | :--- | :---: | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register new user account | `{ name, email, password }` |
| `POST` | `/api/auth/login` | Public | Authenticate and issue JWT | `{ email, password }` |

### Architecture Generation (`/api/architecture` & `/api/generate`)

| Method | Endpoint | Auth | Description | Payload |
| :--- | :--- | :---: | :--- | :--- |
| `POST` | `/api/architecture/analyze-requirements` | Public | Extract entities & tiers | `{ prompt }` |
| `POST` | `/api/architecture/generate` | Public | Generate full architecture | `{ prompt, analyzedRequirements }` |
| `POST` | `/api/architecture/validate` | Public | Check design flaws & gaps | `{ architecture, analyzedRequirements }` |
| `POST` | `/api/architecture/score` | Public | Compute 0–100 score | `{ architecture, validation }` |
| `POST` | `/api/architecture/alternatives` | Public | Generate architectural options | `{ prompt, analyzedRequirements }` |
| `GET` | `/api/architecture/providers/status` | Public | Check AI provider statuses | None |
| `GET` | `/api/generate/history` | **JWT** | Fetch user's saved generations | None |

### Canvas Versioning (`/api/architecture/:id`)

| Method | Endpoint | Auth | Description | Payload |
| :--- | :--- | :---: | :--- | :--- |
| `PUT` | `/api/architecture/:id/canvas` | **JWT** | Save node layout changes | `{ nodes, edges, hldComponents }` |
| `POST` | `/api/architecture/:id/versions` | **JWT** | Create named version snapshot | `{ name, architecture, notes }` |
| `GET` | `/api/architecture/:id/versions` | **JWT** | List version history snapshots | None |
| `POST` | `/api/architecture/:id/restore/:versionId` | **JWT** | Rollback to specific version | None |

### AI Engineering Assistant (`/api/assistant`)

| Method | Endpoint | Auth | Description | Payload |
| :--- | :--- | :---: | :--- | :--- |
| `POST` | `/api/assistant/chat` | **JWT** | Context-aware chat reply | `{ conversationId, message, architecture }` |
| `POST` | `/api/assistant/analyze-impact` | **JWT** | Impact analysis of changes | `{ architecture, proposedChange }` |
| `POST` | `/api/assistant/security-review` | **JWT** | Security vulnerability check | `{ architecture }` |
| `POST` | `/api/assistant/analyze-bottlenecks` | **JWT** | Latency bottleneck analysis | `{ architecture }` |

### Developer Outputs (`/api/developer`)

| Method | Endpoint | Auth | Description | Payload |
| :--- | :--- | :---: | :--- | :--- |
| `POST` | `/api/developer/openapi` | **JWT** | Build OpenAPI 3.0 JSON spec | `{ generationId }` |
| `POST` | `/api/developer/database-scripts` | **JWT** | Generate SQL for PostgreSQL/MySQL | `{ generationId, dialect }` |
| `POST` | `/api/developer/docker` | **JWT** | Generate Dockerfile & Compose | `{ generationId }` |
| `POST` | `/api/developer/artifacts/:id/export` | **JWT** | Download project as ZIP blob | None |

### Cloud Architecture & Terraform (`/api/cloud`)

| Method | Endpoint | Auth | Description | Payload |
| :--- | :--- | :---: | :--- | :--- |
| `POST` | `/api/cloud/:id/map-services` | **JWT** | Map components to AWS/Azure/GCP | `{ targetCloud }` |
| `POST` | `/api/cloud/:id/estimate-cost` | **JWT** | Calculate monthly cloud costs | `{ targetCloud, scaleFactor }` |
| `POST` | `/api/cloud/:id/compare-clouds` | **JWT** | Multi-cloud cost comparison | None |
| `POST` | `/api/cloud/:id/generate-terraform` | **JWT** | Output production Terraform HCL | `{ targetCloud }` |

---

## Security Considerations

ArchMind implements defense-in-depth practices suitable for enterprise prototyping:

- **Password Encryption:** Passwords are never stored in plaintext; salted with 10 rounds of `bcryptjs` before storage.
- **Stateless Authentication:** JSON Web Tokens (JWT) signed with `HS256` and a configurable expiration period (7 days).
- **Client Credential Protection:** Passwords and JWT secrets are never saved in browser `localStorage`. Only the public session token and user profile are cached.
- **Route Authorization:** Protected endpoints strictly verify the Bearer token via `middleware/auth.js` before database access.
- **AI Response Sanitization:** Responses from LLMs pass through recursive JSON parsers and structure normalizers to prevent code injection.
- **Protected Environment Variables:** `.gitignore` includes `**/.env` to prevent private connection strings and API keys from leaking into version control.

---

## Screenshots & Visual Preview

### Visual Assets in Repository

The repository includes pre-built visual assets in `frontend/src/assets/`:
- **Hero Graphic:** `frontend/src/assets/hero.png`

### Application Views

```
+------------------------------------------------------------------------------------+
|                                    LANDING PAGE                                    |
|  - Dark-first aesthetic inspired by Linear & Vercel                                |
|  - Real-time animated architecture topology preview                                |
|  - Tabbed showcase: Canvas, HLD/LLD, Database Schema, REST APIs, Cloud             |
+------------------------------------------------------------------------------------+
|                                 AUTHENTICATION                                     |
|  - 2-Column Split: Interactive Architecture Topology vs. Secure Form               |
|  - Inline validation, password visibility toggle & real-time strength meter        |
+------------------------------------------------------------------------------------+
|                              STUDIO & CANVAS WORKSPACE                             |
|  - 12 Dedicated Tabs for full system inspection                                    |
|  - @xyflow/react canvas with custom nodes, protocols, and auto-align layout        |
|  - Export options: PNG diagram, OpenAPI JSON, SQL scripts, Terraform HCL, ZIP     |
+------------------------------------------------------------------------------------+
```

---

## Roadmap

### Completed Features
- [x] Multi-model AI orchestration (Google Gemini 2.5 Flash + OpenAI GPT-4o-mini).
- [x] Natural language requirement extraction and entity analysis.
- [x] Interactive node canvas with custom handles and PNG image export.
- [x] HLD, LLD, Database Schema, and REST API specification generation.
- [x] Architecture scoring (0-100) and flaw validation engine.
- [x] Version history tree with snapshot restoration.
- [x] Context-aware AI Assistant with impact and bottleneck analysis.
- [x] Developer outputs (OpenAPI 3.0, SQL multi-dialect, Docker, ADR, ZIP export).
- [x] Multi-cloud planning (AWS, Azure, GCP cost estimation and Terraform generation).
- [x] Modern SaaS landing page, 2-column authentication, and collapsible dashboard.

### Planned Enhancements
- [ ] **Live Collaboration:** Real-time multi-user canvas editing using WebSockets.
- [ ] **GitHub PR Integration:** Push generated architecture documentation directly as pull requests.
- [ ] **Kubernetes Helm Generator:** Automatic generation of Helm charts and K8s manifests.
- [ ] **Direct Cloud Deployments:** One-click provisioning via AWS / Azure / GCP Cloud SDKs.

---

## Contributing

Contributions, feedback, and issue reports are welcome!

1. Fork the repository: `https://github.com/SAIVINAY983/Archmind`
2. Create your feature branch: `git checkout -b feature/AmazingFeature`
3. Commit your changes: `git commit -m 'feat: Add some AmazingFeature'`
4. Push to the branch: `git push origin feature/AmazingFeature`
5. Open a Pull Request.

---

## License

Licensing information has not yet been formally published for this repository. Please consult with the repository owner ([SAIVINAY983](https://github.com/SAIVINAY983)) regarding commercial or private usage permissions.
