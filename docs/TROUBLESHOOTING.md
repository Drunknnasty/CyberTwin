# Troubleshooting

### `npm install` fails or takes forever
Delete `node_modules` and `package-lock.json`, then retry with `npm install`. If a specific
package version is unavailable (Next.js/Prisma/etc. release frequently), bump that package's
version in `package.json` to the latest compatible release and retry — the versions pinned here
were current at time of writing but may drift.

### `PrismaClientInitializationError` / can't reach database
- Confirm `DATABASE_URL` is correct and the database is running (`docker compose ps` if using
  Docker, or check your Neon/Supabase dashboard).
- If using a managed provider, confirm you need `?sslmode=require` appended to the connection
  string.
- Run `npm run db:generate` after any schema change before restarting the dev server.

### `npm run db:migrate` fails with "drift detected"
This means the database schema doesn't match migration history (common if you edited tables
manually). In development, it's safe to reset: `npx prisma migrate reset` (⚠️ this drops all data).
Never run `migrate reset` against a production database — use `npm run db:migrate:deploy` there,
which only applies new migrations.

### Login works but every page redirects back to `/login`
Usually means `NEXTAUTH_SECRET` or `NEXTAUTH_URL` is missing or wrong. `NEXTAUTH_URL` must match
the URL you're actually visiting the app at (including port).

### Rate limit errors (`429`) during normal use
Defaults are conservative for a demo (60 req/min/route/user). Raise `RATE_LIMIT_MAX` in `.env` for
local development, or tighten per-route limits in production — see `docs/CUSTOMIZATION.md`.

### Redis connection errors in the server logs
These are non-fatal — `src/lib/redis.ts` and `src/lib/rate-limit.ts` are designed to fall back to
an in-memory limiter if Redis is unreachable. If you don't need Redis locally, remove `REDIS_URL`
from `.env` entirely rather than pointing it at a Redis that isn't running, to avoid noisy retry
logs.

### React Flow graph renders blank
Make sure `reactflow/dist/style.css` is imported (it is, in
`src/app/(app)/assets/graph/page.tsx`) — if you copy that component elsewhere, bring the import
with it. Also confirm you have at least one asset created; the graph intentionally shows an empty
state otherwise.

### Playwright E2E tests time out on `webServer`
The Playwright config runs `npm run build && npm run start` itself, which needs a real, reachable
`DATABASE_URL` at build time (Next.js doesn't need the DB to build, but the app will fail to start
without a working connection once it does real queries). Confirm your `.env` is valid before
running `npm run test:e2e`, or set `PLAYWRIGHT_BASE_URL` to point at an already-running instance
(e.g. one started separately with `npm run dev`) and remove/ignore the `webServer` block for local
iteration.

### Emails/S3 archiving aren't happening
Both are intentionally optional — `src/lib/email.ts` and `src/lib/storage.ts` no-op (with a console
log) when their respective env vars aren't set. This is expected in local development; set
`RESEND_API_KEY` / the `S3_*` vars to activate them.

### TypeScript errors after pulling changes
Run `npm run db:generate` — a Prisma schema change requires regenerating the client, and stale
generated types are a common source of confusing TS errors that look unrelated to your actual
change.
