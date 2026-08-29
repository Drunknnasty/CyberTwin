import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";
import { controlSchema } from "@/lib/validations";

export const POST = withAuth("controls:create", async ({ session, req }) => {
  const body = await req.json().catch(() => null);
  const parsed = controlSchema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(400, "Invalid control data", parsed.error.flatten().fieldErrors);
  }

  const asset = await prisma.asset.findFirst({
    where: { id: parsed.data.assetId, organizationId: session.user.organizationId },
  });
  if (!asset) throw new ApiError(404, "Asset not found");

  const control = await prisma.control.create({ data: parsed.data });
  return NextResponse.json(control, { status: 201 });
});
