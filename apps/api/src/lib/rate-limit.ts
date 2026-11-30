/**
 * In-memory fixed-window limiter keyed by bucket + identity.
 * Single-instance only — replace the store with Redis/Postgres before running >1 API instance (docs/KNOWN_ISSUES.md).
 */
type Entry = { count: number; resetAt: number };
const MAX_KEYS = 50_000;

export class RateLimiter {
  private store = new Map<string, Entry>();
  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Returns seconds until retry when limited, otherwise null. */
  hit(key: string, now = Date.now()): number | null {
    const e = this.store.get(key);
    if (!e || e.resetAt <= now) {
      this.store.set(key, { count: 1, resetAt: now + this.windowMs });
      if (this.store.size > MAX_KEYS) {
        this.sweep(now);
        // Still full of live keys (key rotation attack): evict oldest insertions to bound memory.
        for (const k of this.store.keys()) {
          if (this.store.size <= MAX_KEYS * 0.9) break;
          this.store.delete(k);
        }
      }
      return null;
    }
    e.count++;
    if (e.count > this.limit) return Math.ceil((e.resetAt - now) / 1000);
    return null;
  }

  reset() {
    this.store.clear();
  }

  private sweep(now: number) {
    for (const [k, e] of this.store) if (e.resetAt <= now) this.store.delete(k);
  }
}
