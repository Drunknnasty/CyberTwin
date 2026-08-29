import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";

const patchSchema = z.object({ patched: z.boolean() });

async function assertOwnership(id: string, organizationId: string) {
  const vuln = await prisma.vulnerability.findFirst({
    where: { id, asset: { organizationId } },
  });
  if (!vuln) throw new ApiError(404, "Vulnerability not found");
  return vuln;
}

export const PATCH = withAuth("vulnerabilities:update", async ({ session, req }) => {
  const id = new URL(req.url).pathname.split("/").pop()!;
  await assertOwnership(id, session.user.organizationId);

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "Invalid data", parsed.error.flatten().fieldErrors);

  const updated = await prisma.vulnerability.update({ where: { id }, data: parsed.data });
  return NextResponse.json(updated);
});

export const DELETE = withAuth("vulnerabilities:delete", async ({ session, req }) => {
  const id = new URL(req.url).pathname.split("/").pop()!;
  await assertOwnership(id, session.user.organizationId);
  await prisma.vulnerability.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
