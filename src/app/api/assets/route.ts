import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";
import { assetSchema } from "@/lib/validations";

export const GET = withAuth("assets:list", async ({ session }) => {
  const assets = await prisma.asset.findMany({
    where: { organizationId: session.user.organizationId },
    include: { vulnerabilities: true, controls: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(assets);
});

export const POST = withAuth("assets:create", async ({ session, req }) => {
  const body = await req.json().catch(() => null);
  const parsed = assetSchema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(400, "Invalid asset data", parsed.error.flatten().fieldErrors);
  }

  const asset = await prisma.asset.create({
    data: {
      ...parsed.data,
      notes: parsed.data.notes || null,
      organizationId: session.user.organizationId,
    },
  });
  return NextResponse.json(asset, { status: 201 });
});
