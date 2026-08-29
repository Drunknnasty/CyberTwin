# API Reference

All routes are under `/api`. Every route below except `/api/register` and `/api/auth/*` requires
an authenticated session (a valid Auth.js session cookie) and is scoped to the caller's
organization — you cannot read or modify another organization's data by ID.

Every mutating route validates its body with Zod and returns `400` with a `fieldErrors`-shaped
`issues` object on failure. Every route is rate-limited per user (`429` when exceeded).

## Auth

### `POST /api/register`
Creates an organization and its first (admin) user. Rate-limited by IP.

```json
{ "name": "Jane Doe", "email": "jane@acme.com", "organizationName": "Acme Corp", "password": "…" }
```
→ `201 { id, email }`

### `POST /api/auth/callback/credentials` (and other NextAuth routes)
Handled by Auth.js — use the `signIn("credentials", { email, password })` / `signOut()` helpers
from `next-auth/react` on the client rather than calling these directly.

## Assets

### `GET /api/assets`
Returns all assets in the caller's organization, including their vulnerabilities and controls.

### `POST /api/assets`
```json
{ "name": "Finance DB", "type": "DATABASE", "criticality": "CRITICAL", "exposure": "ISOLATED", "notes": "" }
```
→ `201` with the created asset.

### `PATCH /api/assets/:id`
Partial update — any subset of the `POST` fields.

### `DELETE /api/assets/:id`
Cascades to the asset's vulnerabilities, controls, and trust edges.

## Trust edges

### `GET /api/edges`
### `POST /api/edges`
```json
{ "sourceId": "...", "targetId": "...", "relation": "authenticates_against", "trustLevel": 80 }
```
### `DELETE /api/edges/:id`

## Vulnerabilities

### `POST /api/vulnerabilities`
```json
{ "assetId": "...", "title": "Unpatched RCE", "cveId": "CVE-2024-1234", "severity": "HIGH", "exploitability": 70, "mitreTechniqueId": "T1190" }
```
### `PATCH /api/vulnerabilities/:id` — `{ "patched": true }`
### `DELETE /api/vulnerabilities/:id`

## Controls

### `POST /api/controls`
```json
{ "assetId": "...", "type": "MFA", "strength": 80 }
```
### `PATCH /api/controls/:id` — `{ "active": false }`
### `DELETE /api/controls/:id`

## Scenarios

### `GET /api/scenarios`
List, each including its most recent run.

### `POST /api/scenarios`
```json
{ "name": "Phishing to Finance DB", "entryAssetId": "...", "targetAssetId": "...", "description": "" }
```
Creating a scenario immediately computes and stores the baseline `AttackPathRun`.
→ `201 { scenario, run }`

### `GET /api/scenarios/:id`
Full detail including every run (baseline + what-ifs) and the resolved entry/target assets.

### `DELETE /api/scenarios/:id`

### `POST /api/scenarios/:id/whatif`
Runs a hypothetical simulation without mutating your actual inventory.
```json
{ "label": "Enable MFA on IdP", "toggleControlIds": ["ctrl_1"], "patchVulnerabilityIds": ["vuln_2"] }
```
→ `201` with the new `AttackPathRun` (`isWhatIf: true`).

## Reports

### `GET /api/reports/:scenarioId`
Returns a Markdown file (`Content-Disposition: attachment`) summarizing the scenario's baseline
run: reachability, risk/impact scores, the full step-by-step path with MITRE mappings, and
generic recommendations.

## Error shape

```json
{ "error": "Human-readable message", "issues": { "fieldName": ["validation message"] } }
```
`issues` is only present on `400` validation errors.
