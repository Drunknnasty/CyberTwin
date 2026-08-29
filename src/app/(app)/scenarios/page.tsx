"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { scenarioSchema, type ScenarioInput } from "@/lib/validations";
import { api } from "@/lib/api-client";
import type { Asset, Scenario } from "@/types/models";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { riskLabel } from "@/lib/utils";
import { Plus, ArrowUpRight } from "lucide-react";

const riskVariant = { LOW: "low", MEDIUM: "medium", HIGH: "high", CRITICAL: "critical" } as const;

export default function ScenariosPage() {
  const qc = useQueryClient();
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const { data: assets } = useQuery({ queryKey: ["assets"], queryFn: () => api.get<Asset[]>("/api/assets") });
  const { data: scenarios, isLoading } = useQuery({
    queryKey: ["scenarios"],
    queryFn: () => api.get<Scenario[]>("/api/scenarios"),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ScenarioInput>({ resolver: zodResolver(scenarioSchema) });

  const createScenario = useMutation({
    mutationFn: (v: ScenarioInput) => api.post<{ scenario: Scenario }>("/api/scenarios", v),
    onSuccess: ({ scenario }) => {
      qc.invalidateQueries({ queryKey: ["scenarios"] });
      reset();
      router.push(`/scenarios/${scenario.id}`);
    },
    onError: (err: any) => setServerError(err.message ?? "Could not create scenario"),
  });

  const canCreate = (assets?.length ?? 0) >= 2;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Scenario library</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick an entry point and a target — CyberTwin computes the easiest path between them.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Build a scenario</CardTitle>
          <CardDescription>
            {canCreate ? "Choose where an attacker would start and what they're after." : "Add at least two assets first."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((v) => {
              setServerError(null);
              createScenario.mutate(v);
            })}
            className="grid gap-4 sm:grid-cols-2"
            noValidate
          >
            {serverError && (
              <div className="sm:col-span-2">
                <Alert variant="error">{serverError}</Alert>
              </div>
            )}
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="name">Scenario name</Label>
              <Input id="name" placeholder="External attacker to finance database" {...register("name")} />
              {errors.name && <p className="text-xs text-signal-critical">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="entryAssetId">Entry point</Label>
              <Select id="entryAssetId" disabled={!canCreate} {...register("entryAssetId")}>
                <option value="">Select asset…</option>
                {assets?.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </Select>
              {errors.entryAssetId && <p className="text-xs text-signal-critical">{errors.entryAssetId.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="targetAssetId">Target asset</Label>
              <Select id="targetAssetId" disabled={!canCreate} {...register("targetAssetId")}>
                <option value="">Select asset…</option>
                {assets?.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </Select>
              {errors.targetAssetId && <p className="text-xs text-signal-critical">{errors.targetAssetId.message}</p>}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea id="description" rows={2} {...register("description")} />
            </div>
            <Button type="submit" className="gap-1.5 sm:col-span-2 sm:w-fit" disabled={!canCreate || isSubmitting}>
              <Plus className="h-4 w-4" />
              {isSubmitting ? "Computing path…" : "Generate attack path"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Scenarios ({scenarios?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {!isLoading && scenarios?.length === 0 && (
            <p className="text-sm text-muted-foreground">No scenarios yet.</p>
          )}
          {scenarios?.map((s) => {
            const run = s.runs[0];
            return (
              <Link
                key={s.id}
                href={`/scenarios/${s.id}`}
                className="flex items-center justify-between rounded-md border border-white/5 px-4 py-3 transition-colors hover:border-neon/25"
              >
                <div>
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {run ? (run.reachable ? `Business impact ${run.businessImpact}/100` : "No path found") : "Pending"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {run?.reachable && <Badge variant={riskVariant[riskLabel(run.riskScore)]}>{riskLabel(run.riskScore)}</Badge>}
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
