import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";

const patchSchema = z.object({ active: z.boolean() });

async function assertOwnership(id: string, organizationId: string) {
  const control = await prisma.control.findFirst({
    where: { id, asset: { organizationId } },
  });
  if (!control) throw new ApiError(404, "Control not found");
  return control;
}

export const PATCH = withAuth("controls:update", async ({ session, req }) => {
  const id = new URL(req.url).pathname.split("/").pop()!;
  await assertOwnership(id, session.user.organizationId);

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "Invalid data", parsed.error.flatten().fieldErrors);

  const updated = await prisma.control.update({ where: { id }, data: parsed.data });
  return NextResponse.json(updated);
});

export const DELETE = withAuth("controls:delete", async ({ session, req }) => {
  const id = new URL(req.url).pathname.split("/").pop()!;
  await assertOwnership(id, session.user.organizationId);
  await prisma.control.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
