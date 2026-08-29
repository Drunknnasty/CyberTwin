"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { assetSchema, assetTypes, criticalities, exposures, type AssetInput } from "@/lib/validations";
import { api } from "@/lib/api-client";
import type { Asset } from "@/types/models";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { Trash2, ArrowUpRight, Plus } from "lucide-react";

const criticalityVariant = { LOW: "low", MEDIUM: "medium", HIGH: "high", CRITICAL: "critical" } as const;

export default function AssetsPage() {
  const queryClient = useQueryClient();
  const { data: assets, isLoading } = useQuery({
    queryKey: ["assets"],
    queryFn: () => api.get<Asset[]>("/api/assets"),
  });

  const [serverError, setServerError] = React.useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AssetInput>({
    resolver: zodResolver(assetSchema),
    defaultValues: { type: "SERVER", criticality: "MEDIUM", exposure: "INTERNAL" },
  });

  const createAsset = useMutation({
    mutationFn: (values: AssetInput) => api.post<Asset>("/api/assets", values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      reset({ name: "", type: "SERVER", criticality: "MEDIUM", exposure: "INTERNAL", notes: "" });
    },
    onError: (err: any) => setServerError(err.message ?? "Could not create asset"),
  });

  const deleteAsset = useMutation({
    mutationFn: (id: string) => api.delete(`/api/assets/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["assets"] }),
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">Asset inventory</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every asset that could be a step in an attacker&rsquo;s path.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/assets/graph">
            View trust graph <ArrowUpRight className="ml-1.5 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add an asset</CardTitle>
          <CardDescription>Workstations, servers, identities, cloud accounts — anything an attacker could touch.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((values) => {
              setServerError(null);
              createAsset.mutate(values);
            })}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            noValidate
          >
            {serverError && (
              <div className="sm:col-span-2 lg:col-span-4">
                <Alert variant="error">{serverError}</Alert>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input id="name" placeholder="Finance DB" {...register("name")} />
              {errors.name && <p className="text-xs text-signal-critical">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="type">Type</Label>
              <Select id="type" {...register("type")}>
                {assetTypes.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/_/g, " ")}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="criticality">Criticality</Label>
              <Select id="criticality" {...register("criticality")}>
                {criticalities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="exposure">Exposure</Label>
              <Select id="exposure" {...register("exposure")}>
                {exposures.map((e) => (
                  <option key={e} value={e}>
                    {e.replace(/_/g, " ")}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" rows={1} {...register("notes")} />
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full gap-1.5" disabled={isSubmitting}>
                <Plus className="h-4 w-4" />
                {isSubmitting ? "Adding…" : "Add asset"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Inventory ({assets?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {!isLoading && assets?.length === 0 && (
            <p className="text-sm text-muted-foreground">No assets yet — add your first one above.</p>
          )}
          {assets?.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
              className="flex items-center justify-between rounded-md border border-white/5 px-4 py-3 transition-colors hover:border-neon/25"
            >
              <div className="flex items-center gap-3">
                <div>
                  <Link href={`/assets/${a.id}`} className="text-sm font-medium hover:text-neon">
                    {a.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {a.type.replace(/_/g, " ")} · {a.exposure.replace(/_/g, " ").toLowerCase()} ·{" "}
                    {a.vulnerabilities.filter((v) => !v.patched).length} open findings ·{" "}
                    {a.controls.filter((c) => c.active).length} controls
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={criticalityVariant[a.criticality]}>{a.criticality}</Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${a.name}`}
                  onClick={() => deleteAsset.mutate(a.id)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
