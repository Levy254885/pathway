// Sliding-window limiter. In-memory = single instance only; move to Postgres/Redis if scaled out.
export function createThrottle(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return {
    allow(key: string, now = Date.now()) {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= max) { hits.set(key, recent); return false; }
      recent.push(now); hits.set(key, recent); return true;
    },
  };
}
