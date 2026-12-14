/*
 * Signature checks for the two ways Telegram hands us a user:
 *  - Login Widget on the website: https://core.telegram.org/widgets/login#checking-authorization
 *  - Mini App initData:          https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 * Pure functions (no env access) so they can be unit-tested with any bot token.
 */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

/** Login Widget payloads older than this are rejected (spec: 24 h). */
export const LOGIN_WIDGET_MAX_AGE_SECONDS = 24 * 60 * 60;
/** initData stays the same for the whole Mini App launch; Telegram issues a fresh one on every open. */
export const INIT_DATA_MAX_AGE_SECONDS = 24 * 60 * 60;
/** Tolerated clock difference between Telegram and our servers. */
const CLOCK_SKEW_SECONDS = 60;

export interface TelegramProfile {
  telegramId: bigint;
  firstName: string;
  lastName: string | null;
  username: string | null;
  photoUrl: string | null;
  languageCode: string | null;
}

export type TelegramAuthFailure = 'MALFORMED' | 'BAD_SIGNATURE' | 'EXPIRED';

export type TelegramAuthResult<T> =
  { ok: true; value: T } | { ok: false; reason: TelegramAuthFailure };

const hexHash = z.string().regex(/^[0-9a-f]{64}$/i);
const authDate = z.coerce.number().int().positive();
const telegramId = z.coerce.number().int().positive();

function safeEqualHex(a: string, b: string): boolean {
  const left = Buffer.from(a.toLowerCase(), 'hex');
  const right = Buffer.from(b.toLowerCase(), 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}

function checkFreshness(authDateSeconds: number, maxAgeSeconds: number, now: Date): boolean {
  const nowSeconds = Math.floor(now.getTime() / 1000);
  return (
    authDateSeconds <= nowSeconds + CLOCK_SKEW_SECONDS &&
    nowSeconds - authDateSeconds <= maxAgeSeconds
  );
}

/** Fields sorted by key as `key=value`, joined with "\n"; `hash` itself excluded. */
function dataCheckString(entries: Iterable<[string, string]>): string {
  return [...entries]
    .filter(([key]) => key !== 'hash')
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');
}

// ── Login Widget ────────────────────────────────────────────────────

/** Raw object the widget passes to `data-onauth`; every field takes part in the signature. */
export const loginWidgetPayloadSchema = z.record(
  z.string().max(64),
  z.union([z.string().max(2048), z.number()]),
);
export type LoginWidgetPayload = z.infer<typeof loginWidgetPayloadSchema>;

const widgetUserSchema = z.object({
  id: telegramId,
  first_name: z.string().min(1).max(256),
  last_name: z.string().max(256).optional(),
  username: z.string().max(64).optional(),
  photo_url: z.url().optional(),
  auth_date: authDate,
  hash: hexHash,
});

export function verifyLoginWidget(
  payload: LoginWidgetPayload,
  botToken: string,
  now: Date = new Date(),
): TelegramAuthResult<TelegramProfile> {
  const parsed = widgetUserSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, reason: 'MALFORMED' };

  const secretKey = createHash('sha256').update(botToken).digest();
  const checkString = dataCheckString(
    Object.entries(payload).map(([key, value]) => [key, String(value)]),
  );
  const expected = createHmac('sha256', secretKey).update(checkString).digest('hex');
  if (!safeEqualHex(expected, parsed.data.hash)) return { ok: false, reason: 'BAD_SIGNATURE' };
  if (!checkFreshness(parsed.data.auth_date, LOGIN_WIDGET_MAX_AGE_SECONDS, now)) {
    return { ok: false, reason: 'EXPIRED' };
  }

  const user = parsed.data;
  return {
    ok: true,
    value: {
      telegramId: BigInt(user.id),
      firstName: user.first_name,
      lastName: user.last_name ?? null,
      username: user.username ?? null,
      photoUrl: user.photo_url ?? null,
      languageCode: null,
    },
  };
}

// ── Mini App initData ──────────────────────────────────────────────

const initDataUserSchema = z.object({
  id: telegramId,
  first_name: z.string().max(256),
  last_name: z.string().max(256).optional(),
  username: z.string().max(64).optional(),
  language_code: z.string().max(16).optional(),
  photo_url: z.url().optional(),
});

export interface VerifiedInitData {
  user: TelegramProfile;
  authDate: Date;
  /** `startapp` deep-link parameter, e.g. `room_123456`. */
  startParam: string | null;
}

export function verifyInitData(
  rawInitData: string,
  botToken: string,
  now: Date = new Date(),
): TelegramAuthResult<VerifiedInitData> {
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(rawInitData);
  } catch {
    return { ok: false, reason: 'MALFORMED' };
  }

  const hash = hexHash.safeParse(params.get('hash'));
  const date = authDate.safeParse(params.get('auth_date'));
  if (!hash.success || !date.success) return { ok: false, reason: 'MALFORMED' };

  const secretKey = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expected = createHmac('sha256', secretKey)
    .update(dataCheckString(params.entries()))
    .digest('hex');
  if (!safeEqualHex(expected, hash.data)) return { ok: false, reason: 'BAD_SIGNATURE' };
  if (!checkFreshness(date.data, INIT_DATA_MAX_AGE_SECONDS, now))
    return { ok: false, reason: 'EXPIRED' };

  // Only now, with the signature verified, is the user JSON trusted.
  let userJson: unknown;
  try {
    userJson = JSON.parse(params.get('user') ?? '');
  } catch {
    return { ok: false, reason: 'MALFORMED' };
  }
  const user = initDataUserSchema.safeParse(userJson);
  if (!user.success || user.data.first_name.trim() === '')
    return { ok: false, reason: 'MALFORMED' };

  return {
    ok: true,
    value: {
      user: {
        telegramId: BigInt(user.data.id),
        firstName: user.data.first_name,
        lastName: user.data.last_name || null,
        username: user.data.username || null,
        photoUrl: user.data.photo_url ?? null,
        languageCode: user.data.language_code ?? null,
      },
      authDate: new Date(date.data * 1000),
      startParam: params.get('start_param'),
    },
  };
}
