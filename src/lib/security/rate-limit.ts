import "server-only";

interface RateLimitEntry {
  count: number;

  expiresAt: number;
}

interface RateLimitResult {
  allowed: boolean;

  remaining: number;

  retryAfter: number;
}

const entries = new Map<
  string,
  RateLimitEntry
>();

const MAX_ENTRIES = 10000;

export function checkRateLimit(
  key: string,

  limit = 30,

  windowMs = 60000,
): RateLimitResult {
  const now = Date.now();

  for (const [id, entry] of entries) {
    if (entry.expiresAt <= now) {
      entries.delete(id);
    }
  }

  let entry = entries.get(key);

  if (!entry) {
    if (entries.size >= MAX_ENTRIES) {
      return {
        allowed: false,

        remaining: 0,

        retryAfter: Math.ceil(
          windowMs / 1000,
        ),
      };
    }

    entry = {
      count: 0,

      expiresAt: now + windowMs,
    };

    entries.set(key, entry);
  }

  if (entry.count >= limit) {
    return {
      allowed: false,

      remaining: 0,

      retryAfter: Math.max(
        1,
        Math.ceil(
          (entry.expiresAt - now) / 1000,
        ),
      ),
    };
  }

  entry.count += 1;

  return {
    allowed: true,

    remaining:
      Math.max(0, limit - entry.count),

    retryAfter: 0,
  };
}