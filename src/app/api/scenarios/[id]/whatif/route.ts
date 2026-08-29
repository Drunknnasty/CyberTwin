import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";
import { whatIfSchema } from "@/lib/validations";
import { loadOrgGraph } from "@/lib/graph-loader";
import { computeAttackPath, computeBusinessImpact } from "@/lib/attack-path-engine";

/**
 * Runs a hypothetical simulation without mutating the underlying asset
 * inventory: it clones the org's graph in memory, applies the requested
 * toggles (activate a control, patch a vulnerability), recomputes the
 * attack path, and stores the result as a labeled AttackPathRun so it can
 * be compared against the baseline in the UI.
 */
export const POST = withAuth("scenarios:whatif", async ({ session, req }) => {
  // pathname: "/api/scenarios/{id}/whatif" → ["", "api", "scenarios", "{id}", "whatif"]
  const id = new URL(req.url).pathname.split("/")[3]!;
  const body = await req.json().catch(() => null);
  const parsed = whatIfSchema.safeParse({ ...body, scenarioId: id });
  if (!parsed.success) {
    throw new ApiError(400, "Invalid simulation input", parsed.error.flatten().fieldErrors);
  }

  const orgId = session.user.organizationId;
  const scenario = await prisma.scenario.findFirst({ where: { id, organizationId: orgId } });
  if (!scenario) throw new ApiError(404, "Scenario not found");

  const { assets, edges } = await loadOrgGraph(orgId);

  const toggleSet = new Set(parsed.data.toggleControlIds);
  const patchSet = new Set(parsed.data.patchVulnerabilityIds);

  const simulatedAssets = assets.map((a) => ({
    ...a,
    controls: a.controls.map((c) => (toggleSet.has(c.id) ? { ...c, active: !c.active } : c)),
    vulnerabilities: a.vulnerabilities.map((v) => (patchSet.has(v.id) ? { ...v, patched: true } : v)),
  }));

  const result = computeAttackPath(simulatedAssets, edges, scenario.entryAssetId, scenario.targetAssetId);
  const targetAsset = simulatedAssets.find((a) => a.id === scenario.targetAssetId)!;
  const businessImpact = result.reachable ? computeBusinessImpact(targetAsset, result.riskScore) : 0;

  const run = await prisma.attackPathRun.create({
    data: {
      scenarioId: scenario.id,
      label: parsed.data.label,
      isWhatIf: true,
      pathJson: result.steps as unknown as object,
      reachable: result.reachable,
      riskScore: result.riskScore,
      businessImpact,
      appliedChanges: {
        toggledControlIds: parsed.data.toggleControlIds,
        patchedVulnerabilityIds: parsed.data.patchVulnerabilityIds,
      },
    },
  });

  return NextResponse.json(run, { status: 201 });
});
