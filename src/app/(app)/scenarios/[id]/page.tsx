"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api-client";
import type { Asset, AttackPathRun, Scenario } from "@/types/models";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { cn, riskLabel } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FlaskConical,
  ShieldCheck,
  Gauge,
  Trash2,
} from "lucide-react";

const riskVariant = { LOW: "low", MEDIUM: "medium", HIGH: "high", CRITICAL: "critical" } as const;

function ScoreDial({ label, score, icon: Icon }: { label: string; score: number; icon: React.ElementType }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-white/5 px-4 py-3">
      <Icon className="h-5 w-5 text-neon" />
      <div className="flex-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <div className="mt-1 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-steel">
            <motion.div
              className="h-full bg-neon"
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
          <span className="font-display text-sm font-semibold">{score}</span>
        </div>
      </div>
    </div>
  );
}

function PathTimeline({ run, assetById }: { run: AttackPathRun; assetById: Map<string, Asset> }) {
  if (!run.reachable) {
    return (
      <Alert variant="success">
        No path was found from the entry point to the target under this configuration.
      </Alert>
    );
  }
  return (
    <ol className="space-y-3">
      {run.pathJson.map((step, i) => {
        const asset = assetById.get(step.assetId);
        return (
          <motion.li
            key={`${step.assetId}-${i}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-start gap-3 rounded-lg border border-white/5 p-3"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-neon/40 bg-neon/10 font-mono text-xs text-neon">
              {i + 1}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium">{asset?.name ?? step.assetId}</p>
                <Badge variant={riskVariant[riskLabel(step.stepRisk)]}>risk {step.stepRisk}</Badge>
              </div>
              <p className="mt-1 font-mono text-xs text-neon/80">
                {step.technique.id} · {step.technique.name}
              </p>
              <p className="text-xs text-muted-foreground">{step.technique.tactic}</p>
            </div>
            {i < run.pathJson.length - 1 && <ChevronRight className="mt-1.5 h-4 w-4 shrink-0 text-muted-foreground" />}
          </motion.li>
        );
      })}
    </ol>
  );
}

export default function ScenarioDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();

  const { data: scenario, isLoading } = useQuery({
    queryKey: ["scenario", id],
    queryFn: () => api.get<Scenario>(`/api/scenarios/${id}`),
  });
  const { data: assets } = useQuery({ queryKey: ["assets"], queryFn: () => api.get<Asset[]>("/api/assets") });

  const assetById = React.useMemo(() => new Map((assets ?? []).map((a) => [a.id, a])), [assets]);

  const baseline = scenario?.runs.find((r) => !r.isWhatIf) ?? scenario?.runs[0];
  const whatIfRuns = scenario?.runs.filter((r) => r.isWhatIf) ?? [];
  const [selectedWhatIf, setSelectedWhatIf] = React.useState<string | null>(null);
  const activeWhatIf = whatIfRuns.find((r) => r.id === selectedWhatIf) ?? whatIfRuns[0] ?? null;

  const [label, setLabel] = React.useState("Patched + MFA enforced");
  const [toggleControlIds, setToggleControlIds] = React.useState<Set<string>>(new Set());
  const [patchVulnIds, setPatchVulnIds] = React.useState<Set<string>>(new Set());

  const runWhatIf = useMutation({
    mutationFn: () =>
      api.post<AttackPathRun>(`/api/scenarios/${id}/whatif`, {
        label,
        toggleControlIds: Array.from(toggleControlIds),
        patchVulnerabilityIds: Array.from(patchVulnIds),
      }),
    onSuccess: (run) => {
      qc.invalidateQueries({ queryKey: ["scenario", id] });
      setSelectedWhatIf(run.id);
      setToggleControlIds(new Set());
      setPatchVulnIds(new Set());
    },
  });

  const deleteScenario = useMutation({
    mutationFn: () => api.delete(`/api/scenarios/${id}`),
    onSuccess: () => router.push("/scenarios"),
  });

  const pathAssetIds = new Set(baseline?.pathJson.map((s) => s.assetId) ?? []);
  const relevantAssets = (assets ?? []).filter((a) => pathAssetIds.has(a.id));

  if (isLoading || !scenario) {
    return <p className="text-sm text-muted-foreground">Loading scenario…</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <Button variant="ghost" size="sm" className="mb-2 gap-1.5 pl-0" onClick={() => router.push("/scenarios")}>
            <ChevronLeft className="h-4 w-4" /> Back to scenarios
          </Button>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{scenario.name}</h1>
          {scenario.description && <p className="mt-1 text-sm text-muted-foreground">{scenario.description}</p>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href={`/api/reports/${scenario.id}`} download>
              <Download className="mr-1.5 h-4 w-4" /> Export report
            </a>
          </Button>
          <Button variant="ghost" size="icon" onClick={() => deleteScenario.mutate()} aria-label="Delete scenario">
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>
      </div>

      {baseline && (
        <div className="grid gap-4 sm:grid-cols-2">
          <ScoreDial label="Risk score" score={baseline.riskScore} icon={Gauge} />
          <ScoreDial label="Business impact" score={baseline.businessImpact} icon={ShieldCheck} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Baseline attack path</CardTitle>
            <CardDescription>
              {assetById.get(scenario.entryAssetId)?.name ?? "Entry"} → {assetById.get(scenario.targetAssetId)?.name ?? "Target"}
            </CardDescription>
          </CardHeader>
          <CardContent>{baseline && <PathTimeline run={baseline} assetById={assetById} />}</CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-neon" /> What-if simulator
            </CardTitle>
            <CardDescription>Toggle controls or patch findings on path assets, then recompute.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="whatif-label">Simulation label</Label>
              <Input id="whatif-label" value={label} onChange={(e) => setLabel(e.target.value)} />
            </div>

            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {relevantAssets.map((a) => (
                <div key={a.id} className="rounded-md border border-white/5 p-3">
                  <p className="text-xs font-medium text-muted-foreground">{a.name}</p>
                  {a.vulnerabilities
                    .filter((v) => !v.patched)
                    .map((v) => (
                      <label key={v.id} className="mt-1.5 flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          className="accent-neon"
                          checked={patchVulnIds.has(v.id)}
                          onChange={(e) =>
                            setPatchVulnIds((prev) => {
                              const next = new Set(prev);
                              e.target.checked ? next.add(v.id) : next.delete(v.id);
                              return next;
                            })
                          }
                        />
                        Patch: {v.title}
                      </label>
                    ))}
                  {a.controls.map((c) => (
                    <label key={c.id} className="mt-1.5 flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="accent-neon"
                        checked={toggleControlIds.has(c.id)}
                        onChange={(e) =>
                          setToggleControlIds((prev) => {
                            const next = new Set(prev);
                            e.target.checked ? next.add(c.id) : next.delete(c.id);
                            return next;
                          })
                        }
                      />
                      Toggle {c.type.replace(/_/g, " ")} ({c.active ? "currently active" : "currently inactive"})
                    </label>
                  ))}
                  {a.vulnerabilities.filter((v) => !v.patched).length === 0 && a.controls.length === 0 && (
                    <p className="text-xs text-muted-foreground">No findings or controls on this asset.</p>
                  )}
                </div>
              ))}
              {relevantAssets.length === 0 && (
                <p className="text-sm text-muted-foreground">No path assets to simulate against.</p>
              )}
            </div>

            <Button
              className="w-full gap-1.5"
              disabled={runWhatIf.isPending || (toggleControlIds.size === 0 && patchVulnIds.size === 0)}
              onClick={() => runWhatIf.mutate()}
            >
              <FlaskConical className="h-4 w-4" />
              {runWhatIf.isPending ? "Simulating…" : "Run simulation"}
            </Button>
          </CardContent>
        </Card>
      </div>

      <AnimatePresence>
        {whatIfRuns.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            <Card>
              <CardHeader>
                <CardTitle>Before / after comparison</CardTitle>
                <CardDescription>Select a simulation to compare against the baseline.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {whatIfRuns.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedWhatIf(r.id)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs transition-colors",
                        activeWhatIf?.id === r.id ? "border-neon bg-neon/10 text-neon" : "border-wire text-muted-foreground hover:border-neon/40"
                      )}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                {activeWhatIf && baseline && (
                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Baseline</p>
                      <div className="mb-3 grid grid-cols-2 gap-2">
                        <ScoreDial label="Risk" score={baseline.riskScore} icon={Gauge} />
                        <ScoreDial label="Impact" score={baseline.businessImpact} icon={ShieldCheck} />
                      </div>
                      <PathTimeline run={baseline} assetById={assetById} />
                    </div>
                    <div>
                      <p className="mb-2 text-xs uppercase tracking-wider text-neon">{activeWhatIf.label}</p>
                      <div className="mb-3 grid grid-cols-2 gap-2">
                        <ScoreDial label="Risk" score={activeWhatIf.riskScore} icon={Gauge} />
                        <ScoreDial label="Impact" score={activeWhatIf.businessImpact} icon={ShieldCheck} />
                      </div>
                      <PathTimeline run={activeWhatIf} assetById={assetById} />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
