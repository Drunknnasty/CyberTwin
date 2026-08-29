import Link from "next/link";
import { getCurrentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { riskLabel } from "@/lib/utils";
import { ArrowUpRight, ShieldAlert, Waypoints, FlaskConical, Lock } from "lucide-react";

export default async function DashboardPage() {
  const session = await getCurrentSession();
  const organizationId = session!.user.organizationId;

  const [assetCount, vulnCount, unpatchedCritical, scenarios, criticalAssets] = await Promise.all([
    prisma.asset.count({ where: { organizationId } }),
    prisma.vulnerability.count({ where: { asset: { organizationId } } }),
    prisma.vulnerability.count({
      where: { asset: { organizationId }, patched: false, severity: { in: ["HIGH", "CRITICAL"] } },
    }),
    prisma.scenario.findMany({
      where: { organizationId },
      include: { runs: { orderBy: { createdAt: "desc" }, take: 1 } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.asset.findMany({
      where: { organizationId, criticality: { in: ["HIGH", "CRITICAL"] } },
      include: { vulnerabilities: true, controls: true },
      take: 6,
    }),
  ]);

  const stats = [
    { label: "Assets modeled", value: assetCount, icon: Waypoints, href: "/assets" },
    { label: "Findings tracked", value: vulnCount, icon: ShieldAlert, href: "/assets" },
    { label: "Unpatched high/critical", value: unpatchedCritical, icon: Lock, href: "/assets" },
    { label: "Scenarios run", value: scenarios.length, icon: FlaskConical, href: "/scenarios" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Organization overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          What could an attacker actually do to this organization, right now?
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
                <p className="mt-1.5 font-display text-3xl font-semibold">{s.value}</p>
              </div>
              <s.icon className="h-5 w-5 text-neon/60" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Critical asset exposure</CardTitle>
              <CardDescription>High and critical-value assets in your inventory.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {criticalAssets.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No high or critical assets yet.{" "}
                <Link href="/assets" className="text-neon hover:underline">
                  Add one
                </Link>
                .
              </p>
            )}
            {criticalAssets.map((a) => {
              const unpatched = a.vulnerabilities.filter((v) => !v.patched).length;
              const activeControls = a.controls.filter((c) => c.active).length;
              return (
                <div key={a.id} className="flex items-center justify-between rounded-md border border-white/5 px-3 py-2.5">
                  <div>
                    <p className="text-sm font-medium">{a.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {unpatched} open finding{unpatched === 1 ? "" : "s"} · {activeControls} active control
                      {activeControls === 1 ? "" : "s"}
                    </p>
                  </div>
                  <Badge variant={a.criticality === "CRITICAL" ? "critical" : "high"}>{a.criticality}</Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent scenarios</CardTitle>
              <CardDescription>Latest computed attack paths.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/scenarios">
                View all <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {scenarios.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No scenarios yet.{" "}
                <Link href="/scenarios" className="text-neon hover:underline">
                  Build your first attack scenario
                </Link>
                .
              </p>
            )}
            {scenarios.map((s) => {
              const run = s.runs[0];
              return (
                <Link
                  key={s.id}
                  href={`/scenarios/${s.id}`}
                  className="flex items-center justify-between rounded-md border border-white/5 px-3 py-2.5 transition-colors hover:border-neon/30"
                >
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {run ? (run.reachable ? "Path found" : "No path found") : "Not yet computed"}
                    </p>
                  </div>
                  {run?.reachable && (
                    <Badge
                      variant={
                        riskLabel(run.riskScore) === "CRITICAL"
                          ? "critical"
                          : riskLabel(run.riskScore) === "HIGH"
                          ? "high"
                          : riskLabel(run.riskScore) === "MEDIUM"
                          ? "medium"
                          : "low"
                      }
                    >
                      {riskLabel(run.riskScore)}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
