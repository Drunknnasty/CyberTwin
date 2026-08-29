import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";
import { scenarioSchema } from "@/lib/validations";
import { loadOrgGraph } from "@/lib/graph-loader";
import { computeAttackPath, computeBusinessImpact } from "@/lib/attack-path-engine";

export const GET = withAuth("scenarios:list", async ({ session }) => {
  const scenarios = await prisma.scenario.findMany({
    where: { organizationId: session.user.organizationId },
    include: { runs: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(scenarios);
});

export const POST = withAuth("scenarios:create", async ({ session, req }) => {
  const body = await req.json().catch(() => null);
  const parsed = scenarioSchema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(400, "Invalid scenario data", parsed.error.flatten().fieldErrors);
  }

  const orgId = session.user.organizationId;
  const [entry, target] = await Promise.all([
    prisma.asset.findFirst({ where: { id: parsed.data.entryAssetId, organizationId: orgId } }),
    prisma.asset.findFirst({ where: { id: parsed.data.targetAssetId, organizationId: orgId } }),
  ]);
  if (!entry || !target) throw new ApiError(404, "Entry point or target asset not found");

  const scenario = await prisma.scenario.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description || null,
      entryAssetId: parsed.data.entryAssetId,
      targetAssetId: parsed.data.targetAssetId,
      organizationId: orgId,
      createdById: session.user.id,
    },
  });

  const { assets, edges } = await loadOrgGraph(orgId);
  const result = computeAttackPath(assets, edges, entry.id, target.id);
  const targetGraphAsset = assets.find((a) => a.id === target.id)!;
  const businessImpact = result.reachable ? computeBusinessImpact(targetGraphAsset, result.riskScore) : 0;

  const run = await prisma.attackPathRun.create({
    data: {
      scenarioId: scenario.id,
      label: "Baseline",
      isWhatIf: false,
      pathJson: result.steps as unknown as object,
      reachable: result.reachable,
      riskScore: result.riskScore,
      businessImpact,
    },
  });

  return NextResponse.json({ scenario, run }, { status: 201 });
});
