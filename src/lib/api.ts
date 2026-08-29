import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import { getCurrentSession } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";

export class ApiError extends Error {
  constructor(public status: number, message: string, public issues?: unknown) {
    super(message);
  }
}

type Handler = (ctx: { session: Session; req: Request }) => Promise<Response>;

/**
 * Wraps an API route handler with: authentication, per-user rate limiting,
 * and consistent error → JSON response mapping. Every mutating route in
 * this app goes through this so the security checklist items (auth
 * middleware, rate limiting, no unhandled exceptions leaking stack traces)
 * are enforced in one place rather than per-route.
 */
export function withAuth(routeName: string, handler: Handler) {
  return async (req: Request) => {
    try {
      const session = await getCurrentSession();
      if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const key = `${session.user.id}:${routeName}`;
      const limited = await rateLimit(key);
      if (!limited.success) {
        return NextResponse.json({ error: "Rate limit exceeded. Slow down." }, { status: 429 });
      }

      return await handler({ session, req });
    } catch (err) {
      if (err instanceof ApiError) {
        return NextResponse.json({ error: err.message, issues: err.issues }, { status: err.status });
      }
      console.error(`[api:${routeName}]`, err);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

export function ipRateLimit(req: Request, bucket: string) {
  return rateLimit(`${bucket}:${getClientIp(req)}`);
}
