/**
 * Limitation de debit en memoire : suffisante pour un site sur une seule instance.
 * Si le site est deploye sur plusieurs instances, remplacer par un compteur Redis
 * (le point d'entree `limit()` reste identique).
 */
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function limit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: max - 1, retryAfter: 0 };
  }
  bucket.count += 1;
  if (bucket.count > max) {
    return { ok: false, remaining: 0, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { ok: true, remaining: max - bucket.count, retryAfter: 0 };
}

/** Nettoyage periodique pour eviter que la Map ne grossisse indefiniment. */
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) if (bucket.resetAt < now) buckets.delete(key);
  }, 60_000).unref?.();
}

export function clientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "inconnu";
}
