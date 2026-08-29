import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";
import { assetSchema } from "@/lib/validations";

async function assertOwnership(assetId: string, organizationId: string) {
  const asset = await prisma.asset.findFirst({ where: { id: assetId, organizationId } });
  if (!asset) throw new ApiError(404, "Asset not found");
  return asset;
}

export const PATCH = withAuth("assets:update", async ({ session, req }) => {
  const id = new URL(req.url).pathname.split("/").pop()!;
  await assertOwnership(id, session.user.organizationId);

  const body = await req.json().catch(() => null);
  const parsed = assetSchema.partial().safeParse(body);
  if (!parsed.success) {
    throw new ApiError(400, "Invalid asset data", parsed.error.flatten().fieldErrors);
  }

  const updated = await prisma.asset.update({
    where: { id },
    data: { ...parsed.data, notes: parsed.data.notes || null },
  });
  return NextResponse.json(updated);
});

export const DELETE = withAuth("assets:delete", async ({ session, req }) => {
  const id = new URL(req.url).pathname.split("/").pop()!;
  await assertOwnership(id, session.user.organizationId);
  await prisma.asset.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
