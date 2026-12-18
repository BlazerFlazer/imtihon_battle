import 'server-only';
import { z } from 'zod';

const serverEnvSchema = z.object({
  TELEGRAM_BOT_TOKEN: z
    .string()
    .regex(/^\d+:[\w-]{30,}$/, 'TELEGRAM_BOT_TOKEN must look like 123456789:AA… (from @BotFather)'),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET must be at least 32 characters'),
  ADMIN_TELEGRAM_ID: z
    .string()
    .regex(/^\d*$/, 'ADMIN_TELEGRAM_ID must be a numeric Telegram id')
    .optional()
    .transform((value) => (value ? BigInt(value) : null)),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

/** Validated on first use, so a missing variable fails the request that needs it, not the whole build. */
export function serverEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map(
      (issue) => `${issue.path.join('.')}: ${issue.message}`,
    );
    throw new Error(`Invalid server environment:\n  ${problems.join('\n  ')}`);
  }
  cached = parsed.data;
  return cached;
}

/** Development-only shortcut to sign in as a seeded user (Telegram's widget refuses localhost). */
export function isDevLoginEnabled(): boolean {
  return process.env.NODE_ENV === 'development' && process.env.DEV_LOGIN === '1';
}

/** The card type as people write it, mapped to UZCARD / HUMO; anything else stays as is (invalid). */
function cardType(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const letters = value.toLowerCase().replace(/[^a-zа-яё]/g, '');
  if (!letters) return undefined;
  if (letters === 'humo' || letters === 'хумо') return 'HUMO';
  if (letters === 'uzcard' || letters === 'узкард' || letters === 'узкарт') return 'UZCARD';
  return value;
}

const cardEnvSchema = z.object({
  PAYMENT_CARD_NUMBER: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ''))
    .pipe(z.string().regex(/^\d{16}$/, 'PAYMENT_CARD_NUMBER must have 16 digits')),
  PAYMENT_CARD_HOLDER: z.string().trim().min(2).max(64),
  // "Uzcard", "uzcard ", "UZ-CARD", "Узкард" mean UZCARD; "Humo", "Хумо" mean HUMO.
  PAYMENT_CARD_TYPE: z.preprocess(cardType, z.enum(['UZCARD', 'HUMO']).default('UZCARD')),
});
export type PaymentCardEnv = z.infer<typeof cardEnvSchema>;

/** The card for manual transfers, or null when it is not configured (checkout is then unavailable). */
export function paymentCardEnv(): PaymentCardEnv | null {
  const parsed = cardEnvSchema.safeParse(process.env);
  if (parsed.success) return parsed.data;
  if (process.env.PAYMENT_CARD_NUMBER) {
    console.error(
      '[env] PAYMENT_CARD_* is invalid:',
      parsed.error.issues.map((i) => i.message),
    );
  }
  return null;
}

/** Telegram allows 1–256 characters of A–Z, a–z, 0–9, _ and -; we require at least 16. */
export function telegramWebhookSecret(): string | null {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  return secret && /^[\w-]{16,256}$/.test(secret) ? secret : null;
}

/**
 * Bot API base URL. Overridable outside production only, so tests can point the bot at a
 * local mock and a misconfigured deployment can never send the token elsewhere.
 */
export function telegramApiRoot(): string {
  const override = process.env.TELEGRAM_API_ROOT;
  if (override && process.env.NODE_ENV !== 'production') return override.replace(/\/$/, '');
  return 'https://api.telegram.org';
}

export interface StorageEnv {
  url: string;
  serviceRoleKey: string;
  receiptsBucket: string;
}

/** Set by hand, or by the Vercel ↔ Supabase integration (connected with the `SB_` prefix). */
function supabaseServiceRoleKey(): string | undefined {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SB_SUPABASE_SERVICE_ROLE_KEY;
}

/** Supabase Storage for receipts, or null when not configured (local development uses the disk). */
export function storageEnv(): StorageEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = supabaseServiceRoleKey();
  if (!url || !serviceRoleKey) return null;
  return {
    url: url.replace(/\/$/, ''),
    serviceRoleKey,
    receiptsBucket: process.env.SUPABASE_STORAGE_BUCKET_RECEIPTS || 'receipts',
  };
}

/** Public site URL for links in bot messages; Telegram rejects non-HTTPS button URLs. */
export function publicAppUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_APP_URL;
  return url?.startsWith('https://') ? url.replace(/\/$/, '') : null;
}

export interface RealtimeEnv {
  url: string;
  anonKey: string;
  serviceRoleKey: string;
  /** Signs the short-lived tokens that let a browser join a private battle channel. */
  jwtSecret: string;
}

/** Supabase Realtime for battles, or null when any part is missing. */
export function realtimeEnv(): RealtimeEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = supabaseServiceRoleKey();
  const jwtSecret = process.env.SUPABASE_JWT_SECRET || process.env.SB_SUPABASE_JWT_SECRET;
  if (!url || !anonKey || !serviceRoleKey || !jwtSecret) return null;
  return { url: url.replace(/\/$/, ''), anonKey, serviceRoleKey, jwtSecret };
}
