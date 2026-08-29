"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  vulnerabilitySchema,
  controlSchema,
  trustEdgeSchema,
  severities,
  controlTypes,
  type VulnerabilityInput,
  type ControlInput,
  type TrustEdgeInput,
} from "@/lib/validations";
import { api } from "@/lib/api-client";
import type { Asset, TrustEdge } from "@/types/models";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChevronLeft, Trash2, Plus } from "lucide-react";

const severityVariant = { LOW: "low", MEDIUM: "medium", HIGH: "high", CRITICAL: "critical" } as const;

export default function AssetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();

  const { data: assets } = useQuery({ queryKey: ["assets"], queryFn: () => api.get<Asset[]>("/api/assets") });
  const { data: edges } = useQuery({ queryKey: ["edges"], queryFn: () => api.get<TrustEdge[]>("/api/edges") });

  const asset = assets?.find((a) => a.id === id);
  const otherAssets = assets?.filter((a) => a.id !== id) ?? [];
  const outgoing = edges?.filter((e) => e.sourceId === id) ?? [];

  const vulnForm = useForm<VulnerabilityInput>({
    resolver: zodResolver(vulnerabilitySchema),
    defaultValues: { assetId: id, severity: "MEDIUM", exploitability: 50 },
  });
  const controlForm = useForm<ControlInput>({
    resolver: zodResolver(controlSchema),
    defaultValues: { assetId: id, type: "MFA", strength: 60 },
  });
  const edgeForm = useForm<TrustEdgeInput>({
    resolver: zodResolver(trustEdgeSchema),
    defaultValues: { sourceId: id, relation: "network_reachable", trustLevel: 50 },
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["assets"] });

  const addVuln = useMutation({
    mutationFn: (v: VulnerabilityInput) => api.post("/api/vulnerabilities", v),
    onSuccess: () => {
      invalidate();
      vulnForm.reset({ assetId: id, title: "", cveId: "", severity: "MEDIUM", exploitability: 50, mitreTechniqueId: "" });
    },
  });
  const togglePatched = useMutation({
    mutationFn: ({ vulnId, patched }: { vulnId: string; patched: boolean }) =>
      api.patch(`/api/vulnerabilities/${vulnId}`, { patched }),
    onSuccess: invalidate,
  });
  const deleteVuln = useMutation({
    mutationFn: (vulnId: string) => api.delete(`/api/vulnerabilities/${vulnId}`),
    onSuccess: invalidate,
  });

  const addControl = useMutation({
    mutationFn: (v: ControlInput) => api.post("/api/controls", v),
    onSuccess: () => {
      invalidate();
      controlForm.reset({ assetId: id, type: "MFA", strength: 60 });
    },
  });
  const toggleActive = useMutation({
    mutationFn: ({ controlId, active }: { controlId: string; active: boolean }) =>
      api.patch(`/api/controls/${controlId}`, { active }),
    onSuccess: invalidate,
  });
  const deleteControl = useMutation({
    mutationFn: (controlId: string) => api.delete(`/api/controls/${controlId}`),
    onSuccess: invalidate,
  });

  const addEdge = useMutation({
    mutationFn: (v: TrustEdgeInput) => api.post("/api/edges", v),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["edges"] });
      edgeForm.reset({ sourceId: id, relation: "network_reachable", trustLevel: 50, targetId: undefined });
    },
  });
  const deleteEdge = useMutation({
    mutationFn: (edgeId: string) => api.delete(`/api/edges/${edgeId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["edges"] }),
  });

  if (!asset) {
    return <p className="text-sm text-muted-foreground">Loading asset…</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <Button variant="ghost" size="sm" className="mb-2 gap-1.5 pl-0" onClick={() => router.push("/assets")}>
          <ChevronLeft className="h-4 w-4" /> Back to assets
        </Button>
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl font-semibold tracking-tight">{asset.name}</h1>
          <Badge variant={severityVariant[asset.criticality]}>{asset.criticality}</Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {asset.type.replace(/_/g, " ")} · {asset.exposure.replace(/_/g, " ").toLowerCase()}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Vulnerabilities */}
        <Card>
          <CardHeader>
            <CardTitle>Vulnerabilities</CardTitle>
            <CardDescription>Findings the attack-path engine can exploit if left unpatched.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={vulnForm.handleSubmit((v) => addVuln.mutate(v))}
              className="grid grid-cols-2 gap-2 rounded-md border border-white/5 p-3"
            >
              <Input placeholder="Title (e.g. Unpatched RCE)" className="col-span-2" {...vulnForm.register("title")} />
              <Input placeholder="CVE ID (optional)" {...vulnForm.register("cveId")} />
              <Select {...vulnForm.register("severity")}>
                {severities.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
              <div className="col-span-2 space-y-1">
                <Label>Exploitability ({vulnForm.watch("exploitability")})</Label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  className="w-full accent-neon"
                  {...vulnForm.register("exploitability", { valueAsNumber: true })}
                />
              </div>
              <Input placeholder="MITRE technique ID (e.g. T1078)" className="col-span-2" {...vulnForm.register("mitreTechniqueId")} />
              <Button type="submit" size="sm" className="col-span-2 gap-1.5" disabled={addVuln.isPending}>
                <Plus className="h-3.5 w-3.5" /> Add finding
              </Button>
            </form>

            {asset.vulnerabilities.length === 0 && (
              <p className="text-sm text-muted-foreground">No findings recorded yet.</p>
            )}
            {asset.vulnerabilities.map((v) => (
              <div key={v.id} className="flex items-center justify-between rounded-md border border-white/5 px-3 py-2">
                <div>
                  <p className={`text-sm ${v.patched ? "text-muted-foreground line-through" : ""}`}>{v.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {v.cveId ? `${v.cveId} · ` : ""}exploitability {v.exploitability}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={severityVariant[v.severity]}>{v.severity}</Badge>
                  <Switch checked={v.patched} onCheckedChange={(c) => togglePatched.mutate({ vulnId: v.id, patched: c })} />
                  <Button variant="ghost" size="icon" onClick={() => deleteVuln.mutate(v.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Controls */}
        <Card>
          <CardHeader>
            <CardTitle>Controls</CardTitle>
            <CardDescription>Compensating controls that raise the cost of an attack step.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={controlForm.handleSubmit((v) => addControl.mutate(v))}
              className="grid grid-cols-2 gap-2 rounded-md border border-white/5 p-3"
            >
              <Select className="col-span-2" {...controlForm.register("type")}>
                {controlTypes.map((c) => (
                  <option key={c} value={c}>
                    {c.replace(/_/g, " ")}
                  </option>
                ))}
              </Select>
              <div className="col-span-2 space-y-1">
                <Label>Strength ({controlForm.watch("strength")})</Label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  className="w-full accent-neon"
                  {...controlForm.register("strength", { valueAsNumber: true })}
                />
              </div>
              <Button type="submit" size="sm" className="col-span-2 gap-1.5" disabled={addControl.isPending}>
                <Plus className="h-3.5 w-3.5" /> Add control
              </Button>
            </form>

            {asset.controls.length === 0 && <p className="text-sm text-muted-foreground">No controls recorded yet.</p>}
            {asset.controls.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-md border border-white/5 px-3 py-2">
                <div>
                  <p className="text-sm">{c.type.replace(/_/g, " ")}</p>
                  <p className="text-xs text-muted-foreground">strength {c.strength}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={c.active} onCheckedChange={(v) => toggleActive.mutate({ controlId: c.id, active: v })} />
                  <Button variant="ghost" size="icon" onClick={() => deleteControl.mutate(c.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Trust relationships */}
      <Card>
        <CardHeader>
          <CardTitle>Outgoing trust relationships</CardTitle>
          <CardDescription>
            What {asset.name} can reach or authenticate against — this is what the attack-path engine traverses.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            onSubmit={edgeForm.handleSubmit((v) => addEdge.mutate(v))}
            className="grid gap-2 sm:grid-cols-4"
          >
            <Select
              className="sm:col-span-2"
              aria-label="Target asset"
              {...edgeForm.register("targetId")}
            >
              <option value="">Target asset…</option>
              {otherAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
            <Input placeholder="Relation (e.g. authenticates_against)" {...edgeForm.register("relation")} />
            <div className="flex items-center gap-2">
              <Input type="number" min={0} max={100} {...edgeForm.register("trustLevel", { valueAsNumber: true })} />
              <Button type="submit" size="sm" disabled={addEdge.isPending} aria-label="Add trust relationship">
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </form>

          {outgoing.length === 0 && <p className="text-sm text-muted-foreground">No outgoing relationships yet.</p>}
          {outgoing.map((e) => {
            const target = assets?.find((a) => a.id === e.targetId);
            return (
              <div key={e.id} className="flex items-center justify-between rounded-md border border-white/5 px-3 py-2">
                <p className="text-sm">
                  → <Link href={`/assets/${e.targetId}`} className="hover:text-neon">{target?.name ?? e.targetId}</Link>{" "}
                  <span className="text-muted-foreground">({e.relation}, trust {e.trustLevel})</span>
                </p>
                <Button variant="ghost" size="icon" onClick={() => deleteEdge.mutate(e.id)}>
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
