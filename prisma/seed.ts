import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { computeAttackPath, computeBusinessImpact, type GraphAsset, type GraphEdge } from "../src/lib/attack-path-engine";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@cybertwin.app";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Demo data already seeded — skipping. Delete the user to reseed.");
    return;
  }

  const organization = await prisma.organization.create({ data: { name: "Northwind Logistics" } });

  const passwordHash = await bcrypt.hash("DemoPass123", 12);
  const user = await prisma.user.create({
    data: {
      name: "Demo Analyst",
      email,
      passwordHash,
      role: "ADMIN",
      organizationId: organization.id,
    },
  });

  const workstation = await prisma.asset.create({
    data: {
      name: "Employee Laptop (Sales)",
      type: "WORKSTATION",
      criticality: "LOW",
      exposure: "INTERNET_FACING",
      organizationId: organization.id,
      notes: "Common phishing target; used by the sales team.",
    },
  });

  const idp = await prisma.asset.create({
    data: {
      name: "Azure AD Tenant",
      type: "IDENTITY_PROVIDER",
      criticality: "HIGH",
      exposure: "INTERNET_FACING",
      organizationId: organization.id,
    },
  });

  const fileServer = await prisma.asset.create({
    data: {
      name: "Internal File Server",
      type: "SERVER",
      criticality: "MEDIUM",
      exposure: "INTERNAL",
      organizationId: organization.id,
    },
  });

  const financeDb = await prisma.asset.create({
    data: {
      name: "Finance Database",
      type: "DATABASE",
      criticality: "CRITICAL",
      exposure: "ISOLATED",
      organizationId: organization.id,
      notes: "Contains payroll and vendor payment records.",
    },
  });

  await prisma.trustEdge.createMany({
    data: [
      { sourceId: workstation.id, targetId: idp.id, relation: "authenticates_against", trustLevel: 80 },
      { sourceId: workstation.id, targetId: fileServer.id, relation: "network_reachable", trustLevel: 40 },
      { sourceId: idp.id, targetId: financeDb.id, relation: "admin_of", trustLevel: 70 },
      { sourceId: fileServer.id, targetId: financeDb.id, relation: "network_reachable", trustLevel: 30 },
    ],
  });

  await prisma.vulnerability.createMany({
    data: [
      {
        assetId: workstation.id,
        title: "No MFA enforcement on user accounts",
        severity: "HIGH",
        exploitability: 75,
        mitreTechniqueId: "T1566",
      },
      {
        assetId: idp.id,
        title: "Legacy authentication protocol enabled",
        cveId: null,
        severity: "CRITICAL",
        exploitability: 85,
        mitreTechniqueId: "T1078",
      },
      {
        assetId: fileServer.id,
        title: "Unpatched SMB service",
        cveId: "CVE-2023-1234",
        severity: "HIGH",
        exploitability: 65,
        mitreTechniqueId: "T1210",
      },
    ],
  });

  await prisma.control.createMany({
    data: [
      { assetId: financeDb.id, type: "ENCRYPTION", strength: 70, active: true },
      { assetId: fileServer.id, type: "MONITORING", strength: 40, active: true },
      { assetId: idp.id, type: "MFA", strength: 90, active: false }, // available to flip on in the what-if simulator
    ],
  });

  const scenario = await prisma.scenario.create({
    data: {
      name: "Phishing to Finance Database",
      description: "A phished sales workstation is used to pivot through identity to the finance database.",
      entryAssetId: workstation.id,
      targetAssetId: financeDb.id,
      organizationId: organization.id,
      createdById: user.id,
    },
  });

  // Compute the baseline run directly (mirrors POST /api/scenarios) so the
  // demo scenario has a result to view immediately after seeding.
  const [assets, edges] = await Promise.all([
    prisma.asset.findMany({ where: { organizationId: organization.id }, include: { vulnerabilities: true, controls: true } }),
    prisma.trustEdge.findMany({ where: { source: { organizationId: organization.id } } }),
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
  const graphEdges: GraphEdge[] = edges.map((e) => ({ id: e.id, sourceId: e.sourceId, targetId: e.targetId, trustLevel: e.trustLevel }));

  const result = computeAttackPath(graphAssets, graphEdges, workstation.id, financeDb.id);
  const targetGraphAsset = graphAssets.find((a) => a.id === financeDb.id)!;
  const businessImpact = result.reachable ? computeBusinessImpact(targetGraphAsset, result.riskScore) : 0;

  await prisma.attackPathRun.create({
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

  console.log("Seeded demo organization 'Northwind Logistics'.");
  console.log("Login with: demo@cybertwin.app / DemoPass123");
  console.log(`Scenario created: ${scenario.name} — baseline risk ${result.riskScore}/100.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
