# Setup Guide

## 1. Prerequisites

- Node.js 20+
- A PostgreSQL database (local, Docker, Neon, or Supabase)
- (Optional but recommended for production) Redis, for rate limiting across multiple server instances

## 2. Local environment options

### Option A — Docker Compose (fastest)

Create a `docker-compose.yml` at the project root (not included by default, to keep the repo
deployment-agnostic):

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: cybertwin
      POSTGRES_PASSWORD: cybertwin
      POSTGRES_DB: cybertwin
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
volumes:
  pgdata:
```

Run `docker compose up -d`, then use the default `.env.example` values as-is.

### Option B — Neon / Supabase (managed Postgres)

1. Create a project at [neon.tech](https://neon.tech) or [supabase.com](https://supabase.com).
2. Copy the pooled connection string into `DATABASE_URL`, and the direct (non-pooled) connection
   string into `DIRECT_URL` (Prisma uses `DIRECT_URL` for migrations, `DATABASE_URL` for the app).
3. Redis is optional in this mode — the app falls back to an in-memory rate limiter. For a
   production deployment with multiple instances, add a Redis provider (Upstash works well with
   Vercel) and set `REDIS_URL`.

## 3. Install and configure

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

- `DATABASE_URL` / `DIRECT_URL` — from step 2
- `NEXTAUTH_SECRET` — generate with `openssl rand -base64 32`
- `NEXTAUTH_URL` — `http://localhost:3000` locally, your deployed URL in production
- Everything else (`REDIS_URL`, `RESEND_API_KEY`, `S3_*`, `NEXT_PUBLIC_SENTRY_DSN`) is optional in
  development — each integration checks for its own env vars and no-ops gracefully if unset.

## 4. Database

```bash
npm run db:migrate          # applies migrations, creates the dev database schema
npm run db:seed             # optional: creates a demo org, assets, and a computed scenario
```

`npm run db:studio` opens Prisma Studio if you want to browse/edit data directly.

## 5. Run

```bash
npm run dev
```

Visit http://localhost:3000.

## 6. Testing

```bash
npm run test          # Vitest — unit tests for the attack-path engine
npm run test:e2e       # Playwright — auth + scenario flows (starts its own build+server)
npm run typecheck      # tsc --noEmit
npm run lint           # eslint
```

The E2E suite needs the app buildable end-to-end (i.e. a real `DATABASE_URL` reachable at test
time) since `playwright.config.ts` runs `npm run build && npm run start` as its web server.

## 7. Deploying to Vercel

1. Push this repository to GitHub.
2. Import it in Vercel.
3. Add all variables from `.env.example` in Vercel's Environment Variables settings (use your
   Neon/Supabase production database, a real `NEXTAUTH_SECRET`, and `NEXTAUTH_URL` set to your
   production domain).
4. Vercel runs `npm run build`, which runs `prisma generate` via `postinstall`. Run
   `npm run db:migrate:deploy` once against your production database before or during your first
   deploy (Vercel's "Build Command" can be extended to `npm run db:migrate:deploy && npm run build`
   if you want migrations to run automatically on every deploy).
5. Set up Sentry (optional): create a project at sentry.io, set `NEXT_PUBLIC_SENTRY_DSN`,
   `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT`.

### Production checklist

- [ ] `NEXTAUTH_SECRET` is a strong, unique value (not the placeholder)
- [ ] `NEXTAUTH_URL` matches your real domain (HTTPS)
- [ ] Database is not publicly reachable without credentials; connection string uses SSL
      (`?sslmode=require` for most managed providers)
- [ ] `REDIS_URL` is set if you're running more than one server instance (otherwise rate limiting
      is per-instance, not global)
- [ ] Sentry DSN set, so unhandled errors are actually visible to you in production
- [ ] Reviewed `next.config.mjs`'s CSP if you add any third-party scripts or embeds

## 8. GitHub Actions CI

`.github/workflows/ci.yml` runs on every push/PR to `main`: lint → typecheck → migrate a throwaway
Postgres service container → unit tests → build → Playwright E2E. No secrets are required for CI
since it uses a disposable database and a placeholder `NEXTAUTH_SECRET`.
