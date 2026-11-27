/**
 * Generates a professional, comprehensive README.md consistent with
 * the approved architecture, components, routes, database, and docker setups.
 */

function generateProjectReadme(architecture, projectMetadata = {}) {
  const name = projectMetadata.name || 'ArchMind Production System';
  const desc = projectMetadata.description || 'Production-grade software application designed and scaffolded with ArchMind 2.0';
  const components = architecture?.hld?.components || [];
  const apis = architecture?.apis || [];
  const tables = architecture?.dbSchema?.tables || [];

  return `# ${name}

> ${desc}

---

## 🏗️ Architecture Overview

This project follows a cloud-native modular architecture:

| Component | Tier | Technology | Description |
| :--- | :--- | :--- | :--- |
${components.map((c) => `| **${c.name}** | \`${c.tier || 'backend'}\` | ${c.technology || '-'} | ${c.description || '-'} |`).join('\n')}

---

## 📁 Project Folder Structure

\`\`\`
├── backend/
│   ├── src/
│   │   ├── controllers/      # Route request & response handlers
│   │   ├── services/         # Business domain logic
│   │   ├── models/           # Data entity models (Mongoose/SQL)
│   │   ├── routes/           # REST API endpoints
│   │   ├── middleware/       # JWT auth & error-handling middleware
│   │   ├── config/           # Database and environment configurations
│   │   └── server.js         # Application bootstrap entry point
│   ├── Dockerfile            # Multi-stage container definition
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # View pages and route views
│   │   ├── services/         # Axios API clients
│   │   ├── context/          # React Auth context
│   │   └── App.jsx
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── openapi.json          # OpenAPI 3.1 specification
│   ├── openapi.yaml
│   └── adr/                  # Architecture Decision Records
├── database/
│   └── schema.sql            # SQL table schemas & indexes
├── docker-compose.yml        # Multi-service local orchestrator
├── .env.example              # Environment variables template
└── README.md
\`\`\`

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** >= 18.x
- **Docker** and **Docker Compose**
- **npm** or **pnpm**

---

### Option 1: Running with Docker Compose (Recommended)

1. Clone or extract the project:
   \`\`\`bash
   cd project-root
   \`\`\`

2. Copy the environment variables:
   \`\`\`bash
   cp .env.example .env
   \`\`\`

3. Launch all services:
   \`\`\`bash
   docker-compose up --build
   \`\`\`

- Backend API: \`http://localhost:5000\`
- Frontend Web: \`http://localhost:3000\`
- OpenAPI Docs: \`http://localhost:5000/docs\`

---

### Option 2: Running Locally Without Docker

#### 1. Backend Setup
\`\`\`bash
cd backend
npm install
npm run dev
\`\`\`

#### 2. Frontend Setup
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`

---

## 📡 API Specification Reference

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
${apis.map((a) => `| \`${a.method}\` | \`${a.path}\` | ${a.description} | ${a.authRequired !== false ? 'Yes (Bearer)' : 'Public'} |`).join('\n')}

For interactive Swagger / Redoc documentation, inspect \`docs/openapi.json\`.

---

## 💾 Database Schema

${tables.map((t) => `### \`${t.name}\` Table
- **Primary Key:** \`${t.primaryKey || 'id'}\`
- **Columns:** ${(t.columns || []).map((c) => `\`${c.name}\` (${c.type})`).join(', ')}
`).join('\n')}

Execute \`database/schema.sql\` against your target database instance.

---

## 🔒 Security Best Practices
- **No Hardcoded Secrets:** All secrets, credentials, and tokens are read through \`process.env\`.
- **JWT Authentication:** Protected routes verify signed Bearer tokens using secret validation.
- **TLS & Encryption:** Use TLS 1.3 reverse proxy (e.g. Nginx/CloudFront) in production.
- **Rate Limiting:** API Gateway and routes should enforce rate limits per IP/token.

---

## 🧪 Testing Instructions

Run unit and integration test suites:
\`\`\`bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
\`\`\`

---

*Generated automatically by ArchMind 2.0 Architect Engine.*
`;
}

module.exports = {
  generateProjectReadme,
};
