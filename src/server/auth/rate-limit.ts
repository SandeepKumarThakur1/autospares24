import "server-only";

// Simple in-memory limiter for login attempts (per process).
// Replace with Redis/Upstash when running more than one server instance.
const hits = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit = 5, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, retryInMin: 0 };
  }
  entry.count++;
  return { ok: entry.count <= limit, retryInMin: Math.ceil((entry.reset - now) / 60000) };
}

export function clearRateLimit(key: string) {
  hits.delete(key);
}
