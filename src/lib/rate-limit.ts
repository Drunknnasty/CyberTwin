import { getRedis } from "@/lib/redis";

const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_MAX ?? 60);

// In-memory fallback store, used only when Redis is not configured
// (e.g. local development). Not suitable across multiple server instances.
const memoryStore = new Map<string, { count: number; resetAt: number }>();

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * Fixed-window rate limiter keyed by an identifier (IP address + route, or
 * user id + route). Prefers Redis for correctness across instances; falls
 * back to an in-process Map so local dev works without Redis installed.
 */
export async function rateLimit(key: string): Promise<RateLimitResult> {
  const redis = getRedis();
  const now = Date.now();

  if (redis) {
    try {
      const redisKey = `ratelimit:${key}`;
      const count = await redis.incr(redisKey);
      if (count === 1) {
        await redis.pexpire(redisKey, WINDOW_MS);
      }
      const ttl = await redis.pttl(redisKey);
      const resetAt = now + (ttl > 0 ? ttl : WINDOW_MS);
      return {
        success: count <= MAX_REQUESTS,
        remaining: Math.max(0, MAX_REQUESTS - count),
        resetAt,
      };
    } catch {
      // fall through to in-memory limiter on any Redis failure
    }
  }

  const entry = memoryStore.get(key);
  if (!entry || entry.resetAt < now) {
    memoryStore.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { success: true, remaining: MAX_REQUESTS - 1, resetAt: now + WINDOW_MS };
  }
  entry.count += 1;
  return {
    success: entry.count <= MAX_REQUESTS,
    remaining: Math.max(0, MAX_REQUESTS - entry.count),
    resetAt: entry.resetAt,
  };
}
