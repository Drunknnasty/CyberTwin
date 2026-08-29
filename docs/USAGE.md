# Usage Guide

This is a walkthrough for someone using CyberTwin day-to-day, not a developer setting it up.

## 1. Create your organization

Go to the app and click **Get started**. You'll create an organization name, your own account, and
land straight on your (empty) dashboard.

## 2. Build your asset inventory

Go to **Assets** → fill in the "Add an asset" form. For each meaningful thing in your environment:

- **Name** — something recognizable ("Finance DB", "Sales Laptop Pool")
- **Type** — workstation, server, database, identity provider, cloud account, network device,
  application, or data store
- **Criticality** — how much it would matter if this specific asset were compromised
- **Exposure** — internet-facing, partner-accessible, internal-only, or isolated

Start with the handful of assets that matter most: your identity provider, your most sensitive
database, and one or two common entry points (a typical workstation, a public-facing app).

## 3. Add findings and controls

Click into an asset (its name is a link) to open its detail page. There you can:

- **Add a vulnerability** — a title, optional CVE ID, severity, and an exploitability slider
  (0–100: how easy is this to actually use if you're an attacker who's already reached this
  asset?). Optionally tag it with a MITRE technique ID (e.g. `T1078`) — if you leave it blank,
  CyberTwin picks a sensible default technique based on the asset type.
- **Add a control** — pick a type (MFA, EDR, segmentation, least privilege, patching, monitoring,
  encryption, backup) and a strength. Toggle it active/inactive with the switch — inactive controls
  don't affect scoring, which is exactly what lets you simulate "what if we turned MFA on."

## 4. Connect the trust graph

Still on an asset's detail page, scroll to **Outgoing trust relationships**. This is where you
tell CyberTwin what this asset can reach or authenticate against — e.g. "Sales Laptop →
authenticates_against → Azure AD Tenant" with a trust level of 80. Trust level (0–100) represents
how much the target implicitly trusts things coming from the source; higher trust means an easier
step for an attacker.

Visit **Trust Graph** in the sidebar to see the whole picture at once — node border color reflects
criticality, and thicker/animated edges represent higher trust.

## 5. Build a scenario

Go to **Scenarios** → fill in a name, pick an **entry point** (where an attacker would plausibly
start — usually something internet-facing) and a **target** (usually your most critical asset).
Click **Generate attack path**.

CyberTwin immediately computes the lowest-effort path across your trust graph and takes you to the
scenario page, showing:

- Whether a path exists at all
- An overall **risk score** (0–100) and **business impact score** (0–100)
- Each step in the path, with the MITRE ATT&CK technique it represents and which of your active
  controls (if any) made that step harder

## 6. Run a what-if simulation

On the scenario page, the **What-if simulator** panel lists every inactive control and unpatched
finding on assets along the path. Check the ones you're considering, give the simulation a label
(e.g. "Enable MFA on IdP"), and click **Run simulation**.

You'll get a **before/after comparison**: baseline risk and impact side-by-side with the simulated
numbers, plus whether the path was closed entirely. Past simulations are kept in **Scenario
history** so you can click back through them.

## 7. Export a report

Click **Executive report** on any scenario to download a Markdown file summarizing the scenario,
the path, and recommendations — written for someone who won't open the app themselves.

## Tips

- A scenario with "no path found" is a good outcome — it means your current controls and trust
  relationships successfully isolate that target from that entry point.
- Model trust relationships conservatively at first (only add an edge if the source genuinely can
  reach or authenticate against the target) — an over-connected graph will show attack paths that
  don't reflect reality.
- Revisit scenarios after real changes (a new firewall rule, MFA rollout) by updating the
  underlying controls/vulnerabilities, then open the scenario again — the baseline only updates
  when a new scenario is created, so use **what-if simulations** to check the effect of a change
  before committing to it in the inventory.
