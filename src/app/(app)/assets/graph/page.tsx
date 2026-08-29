"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";
import { api } from "@/lib/api-client";
import type { Asset, TrustEdge } from "@/types/models";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const criticalityColor: Record<string, string> = {
  LOW: "#3DE0FF",
  MEDIUM: "#F5B942",
  HIGH: "#FF6B4A",
  CRITICAL: "#FF3B5C",
};

function layoutNodes(assets: Asset[]): Node[] {
  const cols = Math.ceil(Math.sqrt(assets.length || 1));
  return assets.map((a, i) => ({
    id: a.id,
    position: { x: (i % cols) * 220, y: Math.floor(i / cols) * 140 },
    data: { label: `${a.name}\n${a.type.replace(/_/g, " ")}` },
    style: {
      background: "#0D1220",
      border: `1.5px solid ${criticalityColor[a.criticality]}`,
      borderRadius: 10,
      color: "#E8F6FA",
      fontSize: 12,
      padding: 10,
      width: 170,
      whiteSpace: "pre-line" as const,
      boxShadow: a.criticality === "CRITICAL" ? "0 0 18px rgba(255,59,92,0.35)" : undefined,
    },
  }));
}

function layoutEdges(edges: TrustEdge[]): Edge[] {
  return edges.map((e) => ({
    id: e.id,
    source: e.sourceId,
    target: e.targetId,
    label: `${e.relation} (${e.trustLevel})`,
    labelStyle: { fill: "#7CF0FF", fontSize: 10 },
    style: { stroke: "rgba(61,224,255,0.4)" },
    markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(61,224,255,0.6)" },
    animated: e.trustLevel >= 70,
  }));
}

export default function TrustGraphPage() {
  const { data: assets } = useQuery({ queryKey: ["assets"], queryFn: () => api.get<Asset[]>("/api/assets") });
  const { data: edges } = useQuery({ queryKey: ["edges"], queryFn: () => api.get<TrustEdge[]>("/api/edges") });

  const nodes = React.useMemo(() => layoutNodes(assets ?? []), [assets]);
  const rfEdges = React.useMemo(() => layoutEdges(edges ?? []), [edges]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Trust graph</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Border color reflects criticality — this is the graph the attack-path engine traverses.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Asset & trust map</CardTitle>
          <CardDescription>Drag to rearrange · scroll to zoom.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[560px] w-full overflow-hidden rounded-lg border border-white/5">
            {assets && assets.length > 0 ? (
              <ReactFlow nodes={nodes} edges={rfEdges} fitView proOptions={{ hideAttribution: true }}>
                <Background color="rgba(61,224,255,0.08)" gap={24} />
                <Controls className="!bg-graphite !text-foreground" />
                <MiniMap
                  pannable
                  zoomable
                  maskColor="rgba(5,7,12,0.7)"
                  nodeColor={(n) => (n.style?.border as string)?.split(" ")[2] ?? "#3DE0FF"}
                />
              </ReactFlow>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Add assets and trust relationships to see the graph.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
