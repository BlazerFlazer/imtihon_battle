import 'server-only';
import { db } from '@/lib/db';
import { ApiError } from './errors';

export interface RateLimitRule {
  /** Requests allowed per window. */
  limit: number;
  windowSeconds: number;
}

export const RATE_LIMITS = {
  auth: { limit: 20, windowSeconds: 60 },
  /** The landing question, per IP: plenty for a person, little for a scraper. */
  guestQuestion: { limit: 40, windowSeconds: 60 },
} as const satisfies Record<string, RateLimitRule>;

/**
 * Fixed-window counter in Postgres. One atomic upsert per call, so it holds across all
 * serverless instances. Old windows are deleted by the cleanup cron.
 */
export async function enforceRateLimit(key: string, rule: RateLimitRule): Promise<void> {
  const windowMs = rule.windowSeconds * 1000;
  const windowStart = new Date(Math.floor(Date.now() / windowMs) * windowMs);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimitHit" ("key", "windowStart", "count")
    VALUES (${key}, ${windowStart}, 1)
    ON CONFLICT ("key", "windowStart") DO UPDATE SET "count" = "RateLimitHit"."count" + 1
    RETURNING "count"`;
  const count = rows[0]?.count ?? 0;
  if (count > rule.limit) {
    const retryAfter = Math.max(
      1,
      Math.ceil((windowStart.getTime() + windowMs - Date.now()) / 1000),
    );
    throw new ApiError(429, 'RATE_LIMITED', undefined, { 'Retry-After': String(retryAfter) });
  }
}
