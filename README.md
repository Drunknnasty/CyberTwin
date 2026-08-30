<div align="center">

<img src="https://raw.githubusercontent.com/Drunknnasty/CyberTwin/main/public/logo.svg" alt="CyberTwin logo" width="120" height="120" />

# 🛡️ CyberTwin

### Cybersecurity Digital Twin & Attack Simulation Platform

**"What could an attacker actually do to this organization?"**

<p>
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma" />
  <img src="https://img.shields.io/badge/PostgreSQL-database-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
</p>

<p>
  <img src="https://img.shields.io/badge/React%20Flow-attack%20graphs-FF0072?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Auth.js-authentication-purple?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Vitest-unit%20tests-6E9F18?style=for-the-badge&logo=vitest" />
  <img src="https://img.shields.io/badge/Playwright-E2E-2EAD33?style=for-the-badge&logo=playwright" />
</p>

<p>
  <a href="#-overview">Overview</a> •
  <a href="#-screenshots">Screenshots</a> •
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-installation">Installation</a>
</p>

</div>

---

## 🎯 Overview

**CyberTwin** is an enterprise cybersecurity **digital twin and attack simulation platform**.

Instead of simply listing vulnerabilities, CyberTwin models an organization's environment as an interconnected graph of:

* 🖥️ Assets
* 👤 Identities
* 🔗 Trust relationships
* 🐛 Vulnerabilities
* 🛡️ Security controls
* 💎 Critical / crown-jewel assets

The platform then analyzes how a real adversary could potentially move through that environment — from an entry point toward critical assets.

Each attack step can be mapped to **MITRE ATT&CK**, while business-impact scoring and what-if simulations help answer a practical question:

> **"If we patch this asset or add this control, how much does our risk actually decrease?"**

CyberTwin is **not a vulnerability scanner**. It focuses on reasoning about how existing weaknesses, relationships, and controls can combine into realistic attack paths.

---

## 🧠 How CyberTwin Works

```text
┌────────────────────┐
│   Asset Inventory  │
│                    │
│ Servers • Apps     │
│ Users • Databases  │
│ Infrastructure     │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│  Digital Twin      │
│                    │
│ Assets + Trust     │
│ Relationships      │
│ Vulnerabilities    │
│ Controls           │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│   Attack Graph     │
│                    │
│ Entry Points       │
│ Lateral Movement   │
│ Privilege Paths    │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│ Attack Simulation  │
│                    │
│ What-if scenarios  │
│ Control changes    │
│ Patch simulations  │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│ Results & Impact   │
│                    │
│ Attack Paths       │
│ MITRE ATT&CK       │
│ Business Impact    │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│     Reporting      │
└────────────────────┘
```

---

# 📸 Screenshots

## 🏠 Landing Page

<p align="center">
  <img src="./screenshots/landing.png" alt="CyberTwin landing page" width="95%" />
</p>

CyberTwin introduces the digital-twin approach to cybersecurity assessment and attack simulation.

---

## 📊 Security Dashboard

<p align="center">
  <img src="./screenshots/dashboard.png" alt="CyberTwin dashboard" width="95%" />
</p>

The dashboard provides a centralized view of the modeled environment and security activity.

---

# 🏢 Asset Management

CyberTwin allows you to create and manage the components that make up an organization's digital twin.

### ➕ Add Assets

<p align="center">
  <img src="./screenshots/asset-add.png" alt="CyberTwin asset creation" width="90%" />
</p>

Create assets representing systems, applications, infrastructure, identities, or other components of the environment.

### 📋 Asset Inventory

<p align="center">
  <img src="./screenshots/asset-inventory.png" alt="CyberTwin asset inventory" width="90%" />
</p>

Manage and inspect the assets that form the organization's digital twin.

### 🗺️ Asset Mapping

<p align="center">
  <img src="./screenshots/asset-mapping.png" alt="CyberTwin asset mapping" width="90%" />
</p>

Model relationships and trust paths between assets.

### ⚙️ Asset Properties

<p align="center">
  <img src="./screenshots/asset-properties.png" alt="CyberTwin asset properties" width="90%" />
</p>

Define the properties that influence how assets participate in attack scenarios.

---

# 🧪 Attack Scenario Simulation

CyberTwin allows security teams to construct controlled attack scenarios and evaluate how threats could propagate through the modeled environment.

## 🛠️ Scenario Builder

<p align="center">
  <img src="./screenshots/scenerio-build.png" alt="CyberTwin scenario builder" width="90%" />
</p>

Build a scenario by selecting the relevant assets, relationships, vulnerabilities, and attack conditions.

---

## 📦 Scenario Inventory

<p align="center">
  <img src="./screenshots/scenerio-inventory.png" alt="CyberTwin scenario inventory" width="90%" />
</p>

Manage previously created attack scenarios and simulation configurations.

---

## 🎮 Attack Simulator

<p align="center">
  <img src="./screenshots/scenerio-simulator.png" alt="CyberTwin attack simulator" width="90%" />
</p>

Run controlled simulations against the digital twin to explore possible attacker movement.

---

## 📈 Simulation Results

<p align="center">
  <img src="./screenshots/scenerio-results.png" alt="CyberTwin simulation results" width="90%" />
</p>

Analyze the resulting attack paths, affected assets, and potential security impact.

---

## 🕸️ Attack Graph

<p align="center">
  <img src="./screenshots/graph.png" alt="CyberTwin attack graph" width="95%" />
</p>

CyberTwin represents the environment as a graph and uses weighted relationships to identify potential paths an attacker could follow.

The graph helps answer:

* Where can an attacker enter?
* Which assets can they reach?
* Where can lateral movement occur?
* Which systems become stepping stones?
* Which paths lead to critical assets?
* Where would a security control have the greatest effect?

---

## 📄 Scenario Report

<p align="center">
  <img src="./screenshots/scenerio-report.png" alt="CyberTwin scenario report" width="90%" />
</p>

Simulation results can be presented in a structured report for security analysis and decision-making.

---

# ✨ Features

| Feature                         | Description                                                                  |
| ------------------------------- | ---------------------------------------------------------------------------- |
| 🏢 **Digital Twin Modeling**    | Model assets, identities, trust relationships, vulnerabilities, and controls |
| 🕸️ **Interactive Trust Graph** | Visualize relationships using React Flow                                     |
| 🎯 **Attack-Path Engine**       | Calculate weighted paths from entry points toward critical assets            |
| 🗺️ **MITRE ATT&CK Mapping**    | Map attack-path steps to relevant ATT&CK techniques                          |
| 📊 **Business Impact Scoring**  | Evaluate the potential impact of successful attack paths                     |
| 🧪 **What-If Simulation**       | Compare risk before and after patches or security controls                   |
| 📋 **Scenario Management**      | Create, manage, and run attack scenarios                                     |
| 📄 **Executive Reporting**      | Export structured scenario reports                                           |
| 🔐 **Organization Isolation**   | Keep resources scoped to the authenticated organization                      |
| 🛡️ **Security Controls**       | Rate limiting, CSP, authorization, validation, and secure authentication     |

---

# 🎯 The Attack-Path Engine

The core of CyberTwin is its weighted attack-path algorithm.

Rather than treating every connection as equal, CyberTwin evaluates relationships between assets and attempts to identify paths that represent realistic attacker movement.

Conceptually:

```text
Internet
   │
   ▼
Public Web Server
   │
   │ Exploit
   ▼
Application Server
   │
   │ Credential Access
   ▼
Employee Identity
   │
   │ Privilege / Trust
   ▼
Internal Server
   │
   │ Lateral Movement
   ▼
💎 Crown Jewel
```

Each step can be associated with a **MITRE ATT&CK technique**, allowing the resulting path to be understood in an adversary-focused context.

---

# 🔬 What-If Security Simulation

One of CyberTwin's key capabilities is comparing the environment **before and after a security change**.

For example:

```text
                    BEFORE
                      │
                      ▼
              ┌──────────────┐
              │ Attack Path  │
              │   Risk: 82   │
              └──────┬───────┘
                     │
              Apply security
                 control
                     │
                     ▼
              ┌──────────────┐
              │ Attack Path  │
              │   Risk: 31   │
              └──────────────┘
                    AFTER
```

This allows teams to evaluate questions such as:

* What happens if we patch this server?
* What happens if we remove this trust relationship?
* What happens if we add a security control?
* Which remediation provides the largest risk reduction?
* Which asset is creating the greatest exposure?

---

# 🗺️ MITRE ATT&CK

CyberTwin includes a local, intentionally focused MITRE ATT&CK reference dataset.

The current implementation covers approximately **16 hand-picked techniques** relevant to the demonstration scenarios, particularly around:

* Initial Access
* Credential Access
* Lateral Movement
* Impact

The dataset is deliberately kept small and explainable rather than importing the entire ATT&CK STIX dataset.

See [`docs/CUSTOMIZATION.md`](docs/CUSTOMIZATION.md) for information about expanding coverage.

---

# 🏗️ Architecture

```text
                         ┌─────────────────────────┐
                         │       Next.js 14        │
                         │       App Router        │
                         └────────────┬────────────┘
                                      │
                     ┌────────────────┴────────────────┐
                     │                                 │
                     ▼                                 ▼
             ┌───────────────┐                 ┌───────────────┐
             │  React UI     │                 │  API Routes   │
             │               │                 │               │
             │ React Flow    │                 │ Auth          │
             │ Tailwind      │                 │ Validation    │
             │ Forms         │                 │ Authorization │
             └───────────────┘                 └───────┬───────┘
                                                       │
                                                       ▼
                                            ┌────────────────────┐
                                            │  Attack Path Engine│
                                            │                    │
                                            │ Graph Analysis     │
                                            │ MITRE Mapping      │
                                            │ Risk Calculation   │
                                            └─────────┬──────────┘
                                                      │
                                                      ▼
                                            ┌────────────────────┐
                                            │      Prisma        │
                                            │        ORM         │
                                            └─────────┬──────────┘
                                                      │
                                                      ▼
                                            ┌────────────────────┐
                                            │    PostgreSQL      │
                                            └────────────────────┘
```

---

# 🛠️ Tech Stack

| Layer               | Technology                                                            |
| ------------------- | --------------------------------------------------------------------- |
| Framework           | [Next.js 14](https://nextjs.org/) — App Router                        |
| Language            | [TypeScript](https://www.typescriptlang.org/) — strict                |
| UI                  | [Tailwind CSS](https://tailwindcss.com/)                              |
| Components          | shadcn/ui-style components                                            |
| Animation           | [Framer Motion](https://www.framer.com/motion/)                       |
| Graph Visualization | [React Flow](https://reactflow.dev/)                                  |
| Forms               | [React Hook Form](https://react-hook-form.com/)                       |
| Validation          | [Zod](https://zod.dev/)                                               |
| Data Fetching       | [TanStack Query](https://tanstack.com/query)                          |
| Authentication      | [Auth.js](https://authjs.dev/)                                        |
| Database            | [PostgreSQL](https://www.postgresql.org/)                             |
| ORM                 | [Prisma](https://www.prisma.io/)                                      |
| Rate Limiting       | [Redis](https://redis.io/) with development fallback                  |
| Email               | [Resend](https://resend.com/)                                         |
| Storage             | S3-compatible storage                                                 |
| Testing             | [Vitest](https://vitest.dev/) + [Playwright](https://playwright.dev/) |
| Observability       | [Sentry](https://sentry.io/)                                          |
| CI/CD               | GitHub Actions                                                        |

---

# 🔐 Security Posture

CyberTwin is built with security as a core application concern.

### Authentication & Authorization

* 🔐 Auth.js-based authentication
* 🏢 Organization-scoped authorization
* 👤 Protected application routes
* 🔒 Organization ID checks on resource access

### API Security

* 🛡️ Centralized authentication through `withAuth()`
* 🚦 Per-user rate limiting
* ✅ Server-side Zod validation
* 🔒 Structured error handling
* 🚫 No reliance on client-side validation for security

### Data Protection

* 🔐 bcrypt password hashing
* 🎟️ JWT-based sessions
* ⏱️ 8-hour session expiry
* 🏢 Organization-scoped resource queries

### HTTP Security

Security headers include:

* Content Security Policy
* HSTS
* X-Frame-Options
* Additional hardened HTTP headers

> See [`docs/SETUP.md`](docs/SETUP.md) for the production security checklist.

---

# 🚀 Installation

## Prerequisites

* Node.js **18+**
* PostgreSQL database
* Redis *(optional during development)*

Redis is optional because CyberTwin can fall back to an in-memory rate limiter during development.

---

## 1. Clone the repository

```bash
git clone https://github.com/Drunknnasty/CyberTwin.git
cd CyberTwin
```

---

## 2. Install dependencies

```bash
npm install
```

---

## 3. Configure environment variables

```bash
cp .env.example .env
```

At minimum, configure:

```env
DATABASE_URL="your-postgresql-connection-string"
NEXTAUTH_SECRET="your-secret"
```

Generate a secure secret with:

```bash
openssl rand -base64 32
```

Never commit real credentials or secrets to GitHub.

---

## 4. Initialize the database

```bash
npm run db:migrate
```

Optional demo data:

```bash
npm run db:seed
```

If seeded, the demo account is:

```text
Email:    demo@cybertwin.app
Password: DemoPass123
```

---

## 5. Start CyberTwin

```bash
npm run dev
```

Open:

**http://localhost:3000**

---

# 🧰 Development Commands

```bash
npm run dev              # development server
npm run build            # production build
npm run start            # production server
npm run lint             # ESLint
npm run typecheck        # TypeScript checks
npm run test             # Vitest unit tests
npm run test:e2e         # Playwright end-to-end tests
npm run db:migrate       # Prisma database migration
npm run db:seed          # seed demo data
npm run db:studio        # Prisma Studio
```

---

# 📁 Project Structure

```text
CyberTwin/
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   │
│   │   ├── (app)/
│   │   │   ├── dashboard/
│   │   │   ├── assets/
│   │   │   └── scenarios/
│   │   │
│   │   └── api/
│   │       └── ...
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── app/
│   │   └── marketing/
│   │
│   └── lib/
│       ├── attack-path-engine.ts
│       ├── graph-loader.ts
│       ├── mitre.ts
│       ├── auth.ts
│       ├── session.ts
│       ├── api.ts
│       ├── validations.ts
│       ├── rate-limit.ts
│       ├── redis.ts
│       ├── email.ts
│       └── storage.ts
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
├── tests/
│   ├── unit/
│   └── e2e/
│
├── screenshots/
│   ├── landing.png
│   ├── dashboard.png
│   ├── asset-add.png
│   ├── asset-inventory.png
│   ├── asset-mapping.png
│   ├── asset-properties.png
│   ├── graph.png
│   ├── scenerio-build.png
│   ├── scenerio-inventory.png
│   ├── scenerio-report.png
│   ├── scenerio-results.png
│   └── scenerio-simulator.png
│
├── public/
│   └── logo.svg
│
└── README.md
```

---

# 📚 Documentation

| Documentation                                        | Description                                                       |
| ---------------------------------------------------- | ----------------------------------------------------------------- |
| [`docs/SETUP.md`](docs/SETUP.md)                     | Environment setup, database, deployment, and production checklist |
| [`docs/USAGE.md`](docs/USAGE.md)                     | Building your first digital twin and scenario                     |
| [`docs/API.md`](docs/API.md)                         | REST API reference                                                |
| [`docs/CUSTOMIZATION.md`](docs/CUSTOMIZATION.md)     | Styling, schema extensions, features, and MITRE coverage          |
| [`docs/TROUBLESHOOTING.md`](docs/TROUBLESHOOTING.md) | Common problems and fixes                                         |

---

# 🧪 Testing

CyberTwin uses automated testing for both core logic and application flows.

### Unit Tests

The attack-path engine is covered with **Vitest** tests to verify graph and path calculations.

```bash
npm run test
```

### End-to-End Tests

Application flows are tested using **Playwright**.

```bash
npm run test:e2e
```

---

# 🗺️ Roadmap

### ✅ Current

* [x] Organization authentication
* [x] Asset inventory
* [x] Asset properties
* [x] Trust relationship modeling
* [x] Interactive graph visualization
* [x] Weighted attack-path engine
* [x] MITRE ATT&CK mapping
* [x] Business impact scoring
* [x] Scenario builder
* [x] Attack simulation
* [x] What-if analysis
* [x] Scenario reporting
* [x] Unit testing
* [x] End-to-end testing
* [x] Organization-scoped authorization

### 🔮 Future

* [ ] Expanded MITRE ATT&CK coverage
* [ ] CVE/vulnerability intelligence integrations
* [ ] Automated asset discovery
* [ ] Cloud infrastructure connectors
* [ ] Advanced attack-path optimization
* [ ] Historical risk comparison
* [ ] Automated remediation recommendations
* [ ] Advanced executive dashboards
* [ ] Additional threat-intelligence integrations

---

# ⚠️ Responsible Use

CyberTwin is intended for:

* Authorized security assessments
* Cybersecurity research
* Security architecture analysis
* Threat modeling
* Cybersecurity education
* Controlled attack simulation

CyberTwin **does not attack real systems**. It models a simplified representation of an environment for analysis and simulation.

Only model organizations, systems, assets, and scenarios that you are authorized to assess.

CyberTwin is **not a penetration test**, vulnerability scanner, compliance audit, or replacement for professional security testing.

---

# 📜 License

This project is licensed under the **ISC License**.

---

<div align="center">

<img src="https://raw.githubusercontent.com/Drunknnasty/CyberTwin/main/public/logo.svg" width="70" alt="CyberTwin" />

### 🛡️ CyberTwin

**Model the environment. Simulate the threat. Understand the risk.**

Built with **Next.js · TypeScript · Prisma · PostgreSQL · React Flow**

<br />

⭐ **If CyberTwin is useful to you, consider giving the repository a star.**

</div>
