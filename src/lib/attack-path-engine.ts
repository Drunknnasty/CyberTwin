import { fallbackTechniqueForAssetType, MITRE_TECHNIQUES, type MitreTechnique } from "@/lib/mitre";

export interface GraphVulnerability {
  id: string;
  exploitability: number; // 0-100
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  patched: boolean;
  mitreTechniqueId?: string | null;
}

export interface GraphControl {
  id: string;
  strength: number; // 0-100
  active: boolean;
}

export interface GraphAsset {
  id: string;
  type: string;
  criticality: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  exposure: "INTERNET_FACING" | "PARTNER" | "INTERNAL" | "ISOLATED";
  vulnerabilities: GraphVulnerability[];
  controls: GraphControl[];
}

export interface GraphEdge {
  id: string;
  sourceId: string;
  targetId: string;
  trustLevel: number; // 0-100
}

export interface PathStep {
  assetId: string;
  edgeId: string | null; // null for the entry node
  stepCost: number;
  stepRisk: number; // 0-100, higher = riskier step
  technique: MitreTechnique;
  exploitedVulnerabilityId: string | null;
  mitigatingControlIds: string[];
}

export interface AttackPathResult {
  reachable: boolean;
  totalCost: number;
  riskScore: number; // 0-100
  steps: PathStep[];
}

const CRITICALITY_WEIGHT: Record<GraphAsset["criticality"], number> = {
  LOW: 10,
  MEDIUM: 35,
  HIGH: 65,
  CRITICAL: 90,
};

const EXPOSURE_WEIGHT: Record<GraphAsset["exposure"], number> = {
  ISOLATED: 5,
  INTERNAL: 20,
  PARTNER: 45,
  INTERNET_FACING: 70,
};

const BASE_STEP_COST = 100;

/** Aggregate mitigation strength of a node's active controls, 0-100. */
function controlMitigation(controls: GraphControl[]): { value: number; ids: string[] } {
  const active = controls.filter((c) => c.active);
  if (active.length === 0) return { value: 0, ids: [] };
  // Diminishing returns: controls don't simply stack to 100%.
  let remaining = 1;
  for (const c of active) remaining *= 1 - c.strength / 100;
  return { value: Math.round((1 - remaining) * 100), ids: active.map((c) => c.id) };
}

/** The single easiest-to-exploit unpatched vulnerability on a node, if any. */
function bestVulnerability(vulns: GraphVulnerability[]): GraphVulnerability | null {
  const usable = vulns.filter((v) => !v.patched);
  if (usable.length === 0) return null;
  return usable.reduce((best, v) => (v.exploitability > best.exploitability ? v : best));
}

/**
 * Cost of moving from the current position onto `target` via `edge`.
 * Lower cost = easier for an attacker. Composed of:
 *  - a base cost, reduced by how much the target already trusts the source (edge.trustLevel)
 *  - reduced further by the target's easiest exploitable vulnerability
 *  - increased by the target's active compensating controls
 * Cost is floored so no edge is ever "free".
 */
function edgeCost(edge: GraphEdge, target: GraphAsset) {
  const vuln = bestVulnerability(target.vulnerabilities);
  const mitigation = controlMitigation(target.controls);

  const trustDiscount = (edge.trustLevel / 100) * 40; // up to -40
  const vulnDiscount = vuln ? (vuln.exploitability / 100) * 45 : 0; // up to -45
  const controlPenalty = (mitigation.value / 100) * 50; // up to +50

  const cost = Math.max(5, BASE_STEP_COST - trustDiscount - vulnDiscount + controlPenalty);
  return { cost, vuln, mitigation };
}

function techniqueForStep(target: GraphAsset, vuln: GraphVulnerability | null): MitreTechnique {
  if (vuln?.mitreTechniqueId && MITRE_TECHNIQUES[vuln.mitreTechniqueId]) {
    return MITRE_TECHNIQUES[vuln.mitreTechniqueId]!;
  }
  return fallbackTechniqueForAssetType(target.type);
}

/**
 * Computes the lowest-cost (easiest-for-an-attacker) path from `entryId` to
 * `targetId` across the directed trust graph using Dijkstra's algorithm.
 * Returns `reachable: false` when no directed path exists.
 */
export function computeAttackPath(
  assets: GraphAsset[],
  edges: GraphEdge[],
  entryId: string,
  targetId: string
): AttackPathResult {
  const assetMap = new Map(assets.map((a) => [a.id, a]));
  const outgoing = new Map<string, GraphEdge[]>();
  for (const e of edges) {
    if (!outgoing.has(e.sourceId)) outgoing.set(e.sourceId, []);
    outgoing.get(e.sourceId)!.push(e);
  }

  const dist = new Map<string, number>();
  const prevEdge = new Map<string, GraphEdge>();
  const visited = new Set<string>();
  dist.set(entryId, 0);

  // Simple O(V^2) Dijkstra — graphs here are small (org asset inventories),
  // so a priority queue isn't needed for the target scale of this product.
  while (true) {
    let current: string | null = null;
    let currentDist = Infinity;
    for (const [nodeId, d] of dist) {
      if (!visited.has(nodeId) && d < currentDist) {
        current = nodeId;
        currentDist = d;
      }
    }
    if (current === null) break;
    visited.add(current);
    if (current === targetId) break;

    for (const edge of outgoing.get(current) ?? []) {
      const targetAsset = assetMap.get(edge.targetId);
      if (!targetAsset || visited.has(edge.targetId)) continue;
      const { cost } = edgeCost(edge, targetAsset);
      const candidate = currentDist + cost;
      if (candidate < (dist.get(edge.targetId) ?? Infinity)) {
        dist.set(edge.targetId, candidate);
        prevEdge.set(edge.targetId, edge);
      }
    }
  }

  if (!dist.has(targetId) || !assetMap.has(entryId) || !assetMap.has(targetId)) {
    return { reachable: false, totalCost: Infinity, riskScore: 0, steps: [] };
  }

  // Reconstruct path from target back to entry via prevEdge chain.
  const chain: GraphEdge[] = [];
  let cursor = targetId;
  while (cursor !== entryId) {
    const e = prevEdge.get(cursor);
    if (!e) return { reachable: false, totalCost: Infinity, riskScore: 0, steps: [] };
    chain.push(e);
    cursor = e.sourceId;
  }
  chain.reverse();

  const steps: PathStep[] = [];
  const entryAsset = assetMap.get(entryId)!;
  const entryVuln = bestVulnerability(entryAsset.vulnerabilities);
  steps.push({
    assetId: entryId,
    edgeId: null,
    stepCost: 0,
    stepRisk: EXPOSURE_WEIGHT[entryAsset.exposure],
    technique: techniqueForStep(entryAsset, entryVuln),
    exploitedVulnerabilityId: entryVuln?.id ?? null,
    mitigatingControlIds: [],
  });

  let totalCost = 0;
  for (const edge of chain) {
    const targetAsset = assetMap.get(edge.targetId)!;
    const { cost, vuln, mitigation } = edgeCost(edge, targetAsset);
    totalCost += cost;
    // Normalize a single step's cost (5-100+ range) into a 0-100 risk display value.
    const stepRisk = Math.max(0, Math.min(100, Math.round(100 - cost)));
    steps.push({
      assetId: edge.targetId,
      edgeId: edge.id,
      stepCost: Math.round(cost),
      stepRisk,
      technique: techniqueForStep(targetAsset, vuln),
      exploitedVulnerabilityId: vuln?.id ?? null,
      mitigatingControlIds: mitigation.ids,
    });
  }

  // Overall risk score blends path traversal ease with the criticality of
  // what was ultimately reached.
  const avgStepRisk = steps.reduce((s, st) => s + st.stepRisk, 0) / steps.length;
  const targetAsset = assetMap.get(targetId)!;
  const riskScore = Math.round(avgStepRisk * 0.6 + CRITICALITY_WEIGHT[targetAsset.criticality] * 0.4);

  return { reachable: true, totalCost, riskScore: Math.max(0, Math.min(100, riskScore)), steps };
}

/**
 * Business impact score (0-100): how much it would matter to the
 * organization if this path succeeded, independent of how *likely* it is.
 */
export function computeBusinessImpact(target: GraphAsset, riskScore: number): number {
  const impact =
    CRITICALITY_WEIGHT[target.criticality] * 0.55 +
    EXPOSURE_WEIGHT[target.exposure] * 0.15 +
    riskScore * 0.3;
  return Math.max(0, Math.min(100, Math.round(impact)));
}
