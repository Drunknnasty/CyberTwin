import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { sendWelcomeEmail } from "@/lib/email";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limited = await rateLimit(`register:${ip}`);
  if (!limited.success) {
    return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { name, email, password, organizationName } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with that email already exists" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.$transaction(async (tx) => {
    const organization = await tx.organization.create({ data: { name: organizationName } });
    return tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "ADMIN",
        organizationId: organization.id,
      },
    });
  });

  // Fire-and-forget: never let an email provider outage block account creation.
  void sendWelcomeEmail(user.email, user.name);

  return NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
}
