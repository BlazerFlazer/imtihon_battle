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
