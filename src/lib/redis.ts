import Redis from "ioredis";

const globalForRedis = globalThis as unknown as { redis?: Redis | null };

/**
 * Returns a shared Redis client, or null if REDIS_URL is not configured.
 * Callers must handle the null case (see lib/rate-limit.ts for the pattern) —
 * Redis is a performance/scale optimization here, not a hard dependency for
 * local development.
 */
export function getRedis(): Redis | null {
  if (globalForRedis.redis !== undefined) return globalForRedis.redis;

  if (!process.env.REDIS_URL) {
    globalForRedis.redis = null;
    return null;
  }

  const client = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: 1,
    lazyConnect: true,
  });
  client.on("error", (err) => {
    // Never let a Redis outage crash a request — log and let callers fall back.
    console.error("[redis] connection error:", err.message);
  });
  globalForRedis.redis = client;
  return client;
}
