<div align="center">
  <img src="public/logo.svg" alt="CyberTwin logo" width="120" height="120" />

  # CyberTwin

  **"What could an attacker actually do to this organization?"**

  [![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue?logo=typescript)](https://www.typescriptlang.org/)
  [![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)
  [![Tests](https://img.shields.io/badge/tests-Vitest%20%2B%20Playwright-6E9F18?logo=vitest)](https://vitest.dev/)
  [![License](https://img.shields.io/badge/license-ISC-lightgrey)](#)

</div>

---

## Introduction

CyberTwin is an enterprise **cyber attack simulation platform**. Instead of just listing
vulnerabilities, you model your organization as a digital twin — assets, identities, trust
relationships, vulnerabilities, and controls — and CyberTwin computes the attack path a real
adversary could take from any entry point to your most critical assets, maps each step to
**MITRE ATT&CK**, scores the business impact, and lets you run what-if simulations to see how
much a patch or a new control actually reduces risk.

This is not a vulnerability scanner. It doesn't find findings — it reasons about how the
findings you already have combine into a realistic attack path.

## Description

At its core, CyberTwin turns your environment into a graph:

- **Assets** — servers, identities, applications, data stores — become nodes.
- **Trust relationships** — network access, credential reuse, permissions — become edges.
- **Vulnerabilities and controls** attached to each asset feed a weighted attack-path engine.

The engine then walks that graph the way an attacker would: starting from an exposed entry
point and pathing toward your crown-jewel assets, favoring the path of least resistance. Every
hop is mapped to a MITRE ATT&CK technique, the resulting path is scored for business impact,
and you can simulate "what if I patch this?" or "what if I add this control?" to see the risk
reduction before you spend the engineering time.

**Highlights**

- 🔐 Org-scoped auth (register / login / sessions) via Auth.js
- 🕸️ Interactive trust graph, built with React Flow
- 🎯 Weighted attack-path algorithm, unit-tested
- 🗺️ MITRE ATT&CK technique mapping for every step in a path
- 📊 Business impact scoring and before/after what-if comparisons
- 📄 Executive report export (Markdown)
- 🛡️ Rate limiting, CSP headers, and org-scoped authorization on every API route

## Tech stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 14](https://nextjs.org/) (App Router), [TypeScript](https://www.typescriptlang.org/) (strict) |
| UI | [Tailwind CSS](https://tailwindcss.com/), shadcn/ui-style components, [Framer Motion](https://www.framer.com/motion/), [React Flow](https://reactflow.dev/) |
| Forms & validation | [React Hook Form](https://react-hook-form.com/), [Zod](https://zod.dev/) |
| Data fetching | [TanStack Query](https://tanstack.com/query) |
| Auth | [Auth.js](https://authjs.dev/) (NextAuth, credentials provider) |
| Database & ORM | [PostgreSQL](https://www.postgresql.org/), [Prisma](https://www.prisma.io/) |
| Caching / rate limiting | [Redis](https://redis.io/) (in-memory fallback in dev) |
| Email | [Resend](https://resend.com/) |
| File storage | S3-compatible (AWS S3, Cloudflare R2, Backblaze B2) |
| Testing | [Vitest](https://vitest.dev/) (unit), [Playwright](https://playwright.dev/) (e2e) |
| Observability | [Sentry](https://sentry.io/) |
| CI/CD | GitHub Actions |

## How to run

### Prerequisites

- Node.js 18+
- A PostgreSQL database (local, or a hosted provider like Neon/Supabase)
- Redis (optional in development — falls back to an in-memory rate limiter)

### Steps

```bash
# 1. Clone and install dependencies
git clone https://github.com/<your-username>/cybertwin.git
cd cybertwin
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env — at minimum set DATABASE_URL and NEXTAUTH_SECRET
# Generate a secret with: openssl rand -base64 32

# 3. Set up the database
npm run db:migrate      # creates tables
npm run db:seed         # optional — creates a demo org + scenario

# 4. Run the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If you seeded the database, sign in with
`demo@cybertwin.app` / `DemoPass123`. Otherwise, register a new organization from the landing
page.

### Other useful commands

```bash
npm run build            # production build
npm run start            # run the production build
npm run lint              # ESLint
npm run typecheck         # tsc --noEmit
npm run test               # unit tests (Vitest)
npm run test:e2e           # end-to-end tests (Playwright)
npm run db:studio          # Prisma Studio — browse the database
```

Full setup instructions (including Docker Postgres/Redis and deploying to Vercel + Neon) are in
**[docs/SETUP.md](docs/SETUP.md)**.

## Documentation

| Doc | Covers |
|---|---|
| [docs/SETUP.md](docs/SETUP.md) | Environment setup, database, running locally, deployment |
| [docs/USAGE.md](docs/USAGE.md) | End-user guide: building your first digital twin and scenario |
| [docs/API.md](docs/API.md) | REST API reference |
| [docs/CUSTOMIZATION.md](docs/CUSTOMIZATION.md) | Styling, adding features, extending the schema, expanding MITRE coverage |
| [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) | Common setup issues and fixes |

## Project structure

```
src/
  app/
    (auth)/login, (auth)/register        # public auth pages
    (app)/dashboard, assets, scenarios   # authenticated app (behind middleware)
    api/                                 # REST API routes
  components/
    ui/                                  # shadcn-style primitives (Button, Card, ...)
    app/                                 # app shell (sidebar)
    marketing/                           # landing page pieces
  lib/
    attack-path-engine.ts                # the core graph algorithm (pure functions, unit-tested)
    graph-loader.ts                      # loads an org's assets/edges from Postgres
    mitre.ts                             # local MITRE ATT&CK technique reference data
    auth.ts, session.ts, api.ts          # auth config + route-protection helpers
    validations.ts                       # Zod schemas shared by forms and API routes
    rate-limit.ts, redis.ts              # rate limiting (Redis-backed, in-memory fallback)
    email.ts, storage.ts                 # Resend + S3 integrations
prisma/
  schema.prisma                          # data model
  seed.ts                                # demo data
tests/
  unit/                                  # Vitest — attack-path-engine.test.ts
  e2e/                                   # Playwright — auth + scenario flows
```

## Security posture

- Every mutating API route runs through `withAuth()` (`src/lib/api.ts`): session check,
  per-user rate limiting, and structured error handling in one place.
- All input is validated server-side with Zod — client-side validation is UX only, never
  trusted.
- Every resource lookup is scoped to the caller's `organizationId` — no route lets one
  organization read or modify another's data by guessing an ID.
- Passwords are hashed with bcrypt (cost factor 12). Sessions are JWT-based via Auth.js, with
  8-hour expiry.
- Security headers (CSP, HSTS, X-Frame-Options, etc.) are set globally in `next.config.mjs`.

See `docs/SETUP.md` → "Production checklist" before deploying with real data.

## A note on the MITRE ATT&CK dataset

`src/lib/mitre.ts` ships with ~16 hand-picked techniques covering the tactics most relevant to
the demo scenario (initial access, credential access, lateral movement, impact). It's
intentionally small and explainable rather than a full STIX import. If you need full ATT&CK
coverage, see **[docs/CUSTOMIZATION.md → "Expanding MITRE coverage"](docs/CUSTOMIZATION.md)**.

## Responsible use

CyberTwin models a simplified digital twin of your environment to help you prioritize. It is
not a penetration test and does not touch real systems. Only model organizations and assets
you're authorized to assess.

---

<div align="center">
  Built with Next.js, TypeScript, and Prisma.
</div>
