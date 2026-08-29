import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";

export const DELETE = withAuth("edges:delete", async ({ session, req }) => {
  const id = new URL(req.url).pathname.split("/").pop()!;
  const edge = await prisma.trustEdge.findFirst({
    where: { id, source: { organizationId: session.user.organizationId } },
  });
  if (!edge) throw new ApiError(404, "Relationship not found");

  await prisma.trustEdge.delete({ where: { id } });
  return NextResponse.json({ ok: true });
});
