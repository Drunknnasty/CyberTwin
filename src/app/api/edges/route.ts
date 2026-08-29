import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";
import { trustEdgeSchema } from "@/lib/validations";

export const GET = withAuth("edges:list", async ({ session }) => {
  const edges = await prisma.trustEdge.findMany({
    where: { source: { organizationId: session.user.organizationId } },
  });
  return NextResponse.json(edges);
});

export const POST = withAuth("edges:create", async ({ session, req }) => {
  const body = await req.json().catch(() => null);
  const parsed = trustEdgeSchema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(400, "Invalid relationship data", parsed.error.flatten().fieldErrors);
  }

  const orgId = session.user.organizationId;
  const [source, target] = await Promise.all([
    prisma.asset.findFirst({ where: { id: parsed.data.sourceId, organizationId: orgId } }),
    prisma.asset.findFirst({ where: { id: parsed.data.targetId, organizationId: orgId } }),
  ]);
  if (!source || !target) throw new ApiError(404, "Source or target asset not found");

  const edge = await prisma.trustEdge.create({ data: parsed.data });
  return NextResponse.json(edge, { status: 201 });
});
