// Minimal in-memory sliding-window rate limiter keyed by an identifier (usually
// the caller IP). Good enough to blunt abuse on a single-instance deployment;
// swap for a durable store (Upstash/Redis) if you scale horizontally.

interface Bucket {
  count: number;
  resetAt: number;
}

declare global {
  var __dungeonRateBuckets: Map<string, Bucket> | undefined;
}

function buckets(): Map<string, Bucket> {
  if (!globalThis.__dungeonRateBuckets) globalThis.__dungeonRateBuckets = new Map();
  return globalThis.__dungeonRateBuckets;
}

export interface RateResult {
  allowed: boolean;
  remaining: number;
  resetInMs: number;
}

export function rateLimit(key: string, limit: number, windowMs = 60_000): RateResult {
  const now = Date.now();
  const map = buckets();
  const bucket = map.get(key);

  if (!bucket || now >= bucket.resetAt) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetInMs: windowMs };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0, resetInMs: bucket.resetAt - now };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count, resetInMs: bucket.resetAt - now };
}

/** Best-effort client IP extraction from request headers. */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "anon";
}
