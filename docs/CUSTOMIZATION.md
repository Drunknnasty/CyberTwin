# Customization Guide

## Changing colors / theme

The neon-blue/black palette is defined in two places that need to stay in sync:

1. **CSS variables** — `src/app/globals.css`, under `:root`. These are HSL triplets consumed by
   Tailwind's `hsl(var(--x))` pattern (shadcn convention). Change `--primary` and `--ring` to shift
   the accent color everywhere.
2. **Named palette** — `tailwind.config.ts` → `theme.extend.colors`. `neon`, `void`, `graphite`,
   `steel`, `wire`, and the `signal.*` severity colors are used directly in components (e.g.
   `bg-neon`, `text-signal-critical`). If you change the accent hue, update `neon.DEFAULT` /
   `neon.glow` here too — they're used in the SVG hero (`attack-path-hero.tsx`) and the trust graph
   node styling (`assets/graph/page.tsx`), which reference the hex values directly rather than the
   CSS variables (SVG `stroke`/`fill` needed literal colors).

Fonts: `src/app/layout.tsx` loads three Google Fonts via `next/font/google` (Space Grotesk for
display, Inter for body, JetBrains Mono for the technique IDs). Swap the imports there.

## Adding a new asset type, control type, or severity level

These are Prisma enums, so a change touches three places:

1. `prisma/schema.prisma` — add the value to the relevant `enum` block.
2. `src/lib/validations.ts` — add it to the matching `as const` array (`assetTypes`,
   `controlTypes`, `severities`, etc.) so Zod and the `<Select>` dropdowns pick it up automatically.
3. Run `npm run db:migrate` to generate and apply the migration.

No other code changes are needed — the forms, badges, and API routes all derive from these two
sources of truth.

## Adjusting the attack-path algorithm

All of the scoring logic lives in `src/lib/attack-path-engine.ts` as pure, dependency-free
functions — this is deliberate so you can unit test changes without a database. The key knobs:

- `CRITICALITY_WEIGHT` / `EXPOSURE_WEIGHT` — how much an asset's criticality/exposure contributes
  to risk and business-impact scores.
- `edgeCost()` — the per-step cost formula. Currently: base cost, minus a discount for edge trust
  level and the target's easiest exploitable vulnerability, plus a penalty for active controls
  (with diminishing returns via `controlMitigation()`).
- `computeBusinessImpact()` — the weighting between target criticality, exposure, and path risk.

After changing any formula, run `npm run test` — the existing test suite
(`tests/unit/attack-path-engine.test.ts`) asserts directional properties (e.g. "active controls
should reduce risk", "patched vulnerabilities should be unusable") that should still hold. Add new
test cases for any new behavior before wiring it into the UI.

The algorithm itself is a straightforward Dijkstra over the directed trust graph — swap in a
different search (e.g. k-shortest-paths, to show multiple candidate attack paths instead of just
the cheapest one) by extending `computeAttackPath()`; the shape of `PathStep[]` is what the UI and
report generator consume, so keep that contract stable or update
the `PathTimeline` component in `app/(app)/scenarios/[id]/page.tsx` and
`app/api/reports/[scenarioId]/route.ts` alongside it.

## Expanding MITRE coverage

`src/lib/mitre.ts` has a small curated `MITRE_TECHNIQUES` map. To use the full MITRE ATT&CK
Enterprise matrix:

1. Download the STIX bundle from
   [github.com/mitre-attack/attack-stix-data](https://github.com/mitre-attack/attack-stix-data).
2. Write a small script (not included) that extracts `{ id, name, tactic }` for each
   `attack-pattern` object and writes it to a JSON file, e.g. `src/lib/mitre-full.json`.
3. Import that JSON in `mitre.ts` and merge it into (or replace) `MITRE_TECHNIQUES`.
4. Update `Vulnerability.mitreTechniqueId` entries (or the seed data) to reference the wider set of
   technique IDs as needed.

## Adding a paid tier (Stripe)

Nothing in CyberTwin's current feature set requires payments, so Stripe was intentionally left
out rather than bolted on. If you want to gate scenario count or seats behind a plan:

1. Add `stripeCustomerId` and `plan` fields to the `Organization` model in `prisma/schema.prisma`.
2. Add the `stripe` package and a `src/lib/stripe.ts` client, mirroring the pattern in
   `src/lib/email.ts` (construct the client only if `STRIPE_SECRET_KEY` is set).
3. Add a checkout API route and a webhook route (`src/app/api/webhooks/stripe/route.ts`) that
   verifies the Stripe signature and updates `Organization.plan`.
4. Gate scenario/asset creation in the relevant API routes (`src/app/api/scenarios/route.ts`, etc.)
   with a plan check.

## Archiving reports to S3

`src/lib/storage.ts` exports `archiveReport(key, content)`, which uploads to whatever
S3-compatible bucket is configured in `.env` (AWS S3, Cloudflare R2, Backblaze B2 all work — just
set `S3_ENDPOINT` for non-AWS providers). It's not currently called from the report route, so
reports are download-only by default. To archive every generated report, add this to
`src/app/api/reports/[scenarioId]/route.ts` right before the `return new Response(...)`:

```ts
import { archiveReport } from "@/lib/storage";
void archiveReport(`reports/${scenario.organizationId}/${scenario.id}.md`, markdown);
```

## Adding a new authenticated page

1. Create `src/app/(app)/your-page/page.tsx` — it automatically inherits the sidebar layout and
   auth check from `src/app/(app)/layout.tsx`.
2. Add the route to the `matcher` array in `src/middleware.ts` so it's protected.
3. Add a link in `src/components/app/sidebar.tsx`.

## Rate limits

Defaults are 60 requests/minute per user per route bucket (`RATE_LIMIT_MAX`,
`RATE_LIMIT_WINDOW_MS` in `.env`). Tighten these for expensive routes (e.g. scenario creation,
which runs the graph algorithm) by calling `rateLimit()` with a distinct key and a lower threshold
inside that specific route instead of relying on the shared default in `withAuth()`.
