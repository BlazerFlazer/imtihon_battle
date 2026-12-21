import 'server-only';
import { db, type User } from '@/lib/db';
import { ApiError } from '@/lib/api/errors';
import { serverEnv } from '@/lib/env.server';
import type { Locale } from '@/lib/shared/constants';
import { currentStreak } from '@/lib/shared/progression';
import type { SessionUser } from '@/lib/shared/auth';
import type { TelegramProfile } from './telegram';

function localeFromTelegram(languageCode: string | null): Locale {
  if (languageCode?.startsWith('ru')) return 'ru';
  if (languageCode?.startsWith('en')) return 'en';
  return 'uz';
}

/**
 * One account per Telegram id, whichever client signs in first. Profile fields follow Telegram;
 * language is only guessed on creation (the user may change it later).
 */
export async function upsertTelegramUser(profile: TelegramProfile): Promise<User> {
  const isConfiguredAdmin = serverEnv().ADMIN_TELEGRAM_ID === profile.telegramId;
  const now = new Date();
  const user = await db.user.upsert({
    where: { telegramId: profile.telegramId },
    create: {
      telegramId: profile.telegramId,
      firstName: profile.firstName,
      lastName: profile.lastName,
      username: profile.username,
      photoUrl: profile.photoUrl,
      language: localeFromTelegram(profile.languageCode),
      role: isConfiguredAdmin ? 'ADMIN' : 'STUDENT',
      lastSeenAt: now,
      onboardingSteps: { create: { step: 'SIGNED_IN' } },
    },
    update: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      username: profile.username,
      // The widget omits photo_url when the user hides their photo; keep the last known one then.
      ...(profile.photoUrl ? { photoUrl: profile.photoUrl } : {}),
      ...(isConfiguredAdmin ? { role: 'ADMIN' as const } : {}),
      lastSeenAt: now,
    },
  });
  if (user.isBanned) throw new ApiError(403, 'BANNED');
  return user;
}

export function isProActive(user: Pick<User, 'proUntil'>, now = new Date()): boolean {
  return user.proUntil !== null && user.proUntil > now;
}

export function toSessionUser(user: User): SessionUser {
  return {
    id: user.id,
    telegramId: user.telegramId.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    photoUrl: user.photoUrl,
    language: user.language,
    role: user.role,
    isPro: isProActive(user),
    proUntil: user.proUntil?.toISOString() ?? null,
    xp: user.xp,
    level: user.level,
    streak: currentStreak(user.streak, user.lastActiveDate, undefined, user.lastFreezeWeek),
  };
}
