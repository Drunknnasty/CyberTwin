import { prisma } from "@/lib/prisma";
import type { GraphAsset, GraphEdge } from "@/lib/attack-path-engine";

export async function loadOrgGraph(organizationId: string): Promise<{
  assets: GraphAsset[];
  edges: GraphEdge[];
}> {
  const [assets, edges] = await Promise.all([
    prisma.asset.findMany({
      where: { organizationId },
      include: { vulnerabilities: true, controls: true },
    }),
    prisma.trustEdge.findMany({
      where: { source: { organizationId } },
    }),
  ]);

  const graphAssets: GraphAsset[] = assets.map((a) => ({
    id: a.id,
    type: a.type,
    criticality: a.criticality,
    exposure: a.exposure,
    vulnerabilities: a.vulnerabilities.map((v) => ({
      id: v.id,
      exploitability: v.exploitability,
      severity: v.severity,
      patched: v.patched,
      mitreTechniqueId: v.mitreTechniqueId,
    })),
    controls: a.controls.map((c) => ({ id: c.id, strength: c.strength, active: c.active })),
  }));

  const graphEdges: GraphEdge[] = edges.map((e) => ({
    id: e.id,
    sourceId: e.sourceId,
    targetId: e.targetId,
    trustLevel: e.trustLevel,
  }));

  return { assets: graphAssets, edges: graphEdges };
}
