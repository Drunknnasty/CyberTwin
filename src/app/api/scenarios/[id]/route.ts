import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";

export const GET = withAuth("scenarios:detail", async ({ session, req }) => {
  const id = new URL(req.url).pathname.split("/").pop()!;
  const scenario = await prisma.scenario.findFirst({
    where: { id, organizationId: session.user.organizationId },
    include: { runs: { orderBy: { createdAt: "desc" } } },
  });
  if (!scenario) throw new ApiError(404, "Scenario not found");

  const [entryAsset, targetAsset] = await Promise.all([
    prisma.asset.findUnique({ where: { id: scenario.entryAssetId } }),
    prisma.asset.findUnique({ where: { id: scenario.targetAssetId } }),
  ]);

  return NextResponse.json({ ...scenario, entryAsset, targetAsset });
});

export const DELETE = withAuth("scenarios:delete", async ({ session, req }) => {
  const id = new URL(req.url).pathname.split("/").pop()!;
  const scenario = await prisma.scenario.findFirst({
    where: { id, organizationId: session.user.organizationId },
  });
  if (!scenario) throw new ApiError(404, "Scenario not found");

  await prisma.scenario.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
