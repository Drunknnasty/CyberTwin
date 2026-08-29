import { describe, it, expect } from "vitest";
import {
  computeAttackPath,
  computeBusinessImpact,
  type GraphAsset,
  type GraphEdge,
} from "@/lib/attack-path-engine";

function asset(overrides: Partial<GraphAsset> & { id: string }): GraphAsset {
  return {
    type: "SERVER",
    criticality: "MEDIUM",
    exposure: "INTERNAL",
    vulnerabilities: [],
    controls: [],
    ...overrides,
  };
}

describe("computeAttackPath", () => {
  it("returns unreachable when there is no directed path", () => {
    const assets = [asset({ id: "a" }), asset({ id: "b" })];
    const edges: GraphEdge[] = [];
    const result = computeAttackPath(assets, edges, "a", "b");
    expect(result.reachable).toBe(false);
    expect(result.steps).toHaveLength(0);
  });

  it("finds a direct path across a single trusted edge", () => {
    const assets = [
      asset({ id: "workstation", exposure: "INTERNET_FACING" }),
      asset({ id: "db", type: "DATABASE", criticality: "CRITICAL" }),
    ];
    const edges: GraphEdge[] = [
      { id: "e1", sourceId: "workstation", targetId: "db", trustLevel: 80 },
    ];
    const result = computeAttackPath(assets, edges, "workstation", "db");
    expect(result.reachable).toBe(true);
    expect(result.steps.map((s) => s.assetId)).toEqual(["workstation", "db"]);
    expect(result.riskScore).toBeGreaterThan(0);
  });

  it("prefers the lower-cost path when multiple routes exist", () => {
    const assets = [
      asset({ id: "entry" }),
      asset({
        id: "hardened",
        controls: [{ id: "c1", strength: 90, active: true }],
      }),
      asset({
        id: "weak",
        vulnerabilities: [
          { id: "v1", exploitability: 95, severity: "CRITICAL", patched: false },
        ],
      }),
      asset({ id: "target", type: "DATABASE", criticality: "CRITICAL" }),
    ];
    const edges: GraphEdge[] = [
      { id: "e1", sourceId: "entry", targetId: "hardened", trustLevel: 50 },
      { id: "e2", sourceId: "hardened", targetId: "target", trustLevel: 50 },
      { id: "e3", sourceId: "entry", targetId: "weak", trustLevel: 50 },
      { id: "e4", sourceId: "weak", targetId: "target", trustLevel: 50 },
    ];
    const result = computeAttackPath(assets, edges, "entry", "target");
    expect(result.reachable).toBe(true);
    const visited = result.steps.map((s) => s.assetId);
    expect(visited).toContain("weak");
    expect(visited).not.toContain("hardened");
  });

  it("treats patched vulnerabilities as unusable", () => {
    const assets = [
      asset({ id: "entry" }),
      asset({
        id: "target",
        type: "DATABASE",
        criticality: "HIGH",
        vulnerabilities: [{ id: "v1", exploitability: 99, severity: "CRITICAL", patched: true }],
      }),
    ];
    const edges: GraphEdge[] = [{ id: "e1", sourceId: "entry", targetId: "target", trustLevel: 50 }];
    const result = computeAttackPath(assets, edges, "entry", "target");
    expect(result.steps[1]?.exploitedVulnerabilityId).toBeNull();
  });

  it("active controls raise step cost and reduce step risk", () => {
    const baseAssets = (active: boolean): GraphAsset[] => [
      asset({ id: "entry" }),
      asset({
        id: "target",
        type: "DATABASE",
        criticality: "HIGH",
        controls: [{ id: "c1", strength: 80, active }],
      }),
    ];
    const edges: GraphEdge[] = [{ id: "e1", sourceId: "entry", targetId: "target", trustLevel: 50 }];
    const withControl = computeAttackPath(baseAssets(true), edges, "entry", "target");
    const withoutControl = computeAttackPath(baseAssets(false), edges, "entry", "target");
    expect(withControl.steps[1]!.stepRisk).toBeLessThan(withoutControl.steps[1]!.stepRisk);
  });
});

describe("computeBusinessImpact", () => {
  it("scores a critical, internet-facing target higher than a low-criticality internal one", () => {
    const critical = asset({ id: "t1", criticality: "CRITICAL", exposure: "INTERNET_FACING" });
    const low = asset({ id: "t2", criticality: "LOW", exposure: "ISOLATED" });
    expect(computeBusinessImpact(critical, 70)).toBeGreaterThan(computeBusinessImpact(low, 70));
  });

  it("stays within the 0-100 bound", () => {
    const critical = asset({ id: "t1", criticality: "CRITICAL", exposure: "INTERNET_FACING" });
    expect(computeBusinessImpact(critical, 100)).toBeLessThanOrEqual(100);
    expect(computeBusinessImpact(critical, 0)).toBeGreaterThanOrEqual(0);
  });
});
