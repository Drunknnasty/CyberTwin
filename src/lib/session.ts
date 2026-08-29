import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getCurrentSession() {
  return getServerSession(authOptions);
}

/**
 * Throws a plain Error if there is no authenticated session. Intended for
 * use inside API routes / server actions, wrapped in a try/catch that maps
 * to a 401 response (see lib/api.ts → withAuth).
 */
export async function requireSession() {
  const session = await getCurrentSession();
  if (!session?.user) {
    throw new Error("UNAUTHENTICATED");
  }
  return session;
}
