import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth, ApiError } from "@/lib/api";
import { vulnerabilitySchema } from "@/lib/validations";

export const POST = withAuth("vulnerabilities:create", async ({ session, req }) => {
  const body = await req.json().catch(() => null);
  const parsed = vulnerabilitySchema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(400, "Invalid vulnerability data", parsed.error.flatten().fieldErrors);
  }

  const asset = await prisma.asset.findFirst({
    where: { id: parsed.data.assetId, organizationId: session.user.organizationId },
  });
  if (!asset) throw new ApiError(404, "Asset not found");

  const vuln = await prisma.vulnerability.create({
    data: { ...parsed.data, cveId: parsed.data.cveId || null, mitreTechniqueId: parsed.data.mitreTechniqueId || null },
  });
  return NextResponse.json(vuln, { status: 201 });
});
