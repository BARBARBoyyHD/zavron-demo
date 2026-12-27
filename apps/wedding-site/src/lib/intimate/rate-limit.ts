/**
 * Tiny in-memory rate limiter for write/upload endpoints. Buckets are keyed by
 * caller-supplied key (route + client IP) and expire after windowMs.
 */
type Bucket = { count: number; resetAt: number };

const globalForLimiter = globalThis as unknown as { __intimateRateBuckets?: Map<string, Bucket> };

function buckets(): Map<string, Bucket> {
  if (!globalForLimiter.__intimateRateBuckets) {
    globalForLimiter.__intimateRateBuckets = new Map();
  }
  return globalForLimiter.__intimateRateBuckets;
}

export function rateLimit(
  key: string,
  max: number,
  windowMs: number,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const map = buckets();
  if (map.size > 500) {
    for (const [bucketKey, entry] of map) {
      if (entry.resetAt <= now) map.delete(bucketKey);
    }
  }
  const entry = map.get(key);
  if (!entry || entry.resetAt <= now) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.count >= max) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
