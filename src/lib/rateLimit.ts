/**
 * Counts hits per key in memory. Best effort: each server instance has its own
 * counter, which is enough to slow down a script hitting one form.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return function isLimited(key: string, now = Date.now()): boolean {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return true;
    }
    if (hits.size > 5000) hits.clear();
    hits.set(key, [...recent, now]);
    return false;
  };
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}
