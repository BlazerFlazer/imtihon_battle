import 'server-only';
import type { User as TelegramUser } from 'grammy/types';
import { ApiError } from '@/lib/api/errors';
import { upsertTelegramUser } from '@/lib/auth/users';
import { db } from '@/lib/db';
import { acceptInvite } from '@/lib/friends/service';

/**
 * `/start friend_<code>`: the webhook is authenticated by its secret, so `from` is Telegram's own
 * data and may create the account, exactly like a first sign-in would.
 */
export async function handleFriendInvite(
  from: TelegramUser,
  code: string,
  reply: (text: string) => Promise<unknown>,
): Promise<void> {
  const user = await upsertTelegramUser({
    telegramId: BigInt(from.id),
    firstName: from.first_name,
    lastName: from.last_name ?? null,
    username: from.username ?? null,
    photoUrl: null,
    languageCode: from.language_code ?? null,
  });
  await db.user.update({ where: { id: user.id }, data: { botStarted: true } });
  try {
    const inviter = await acceptInvite(user, code.toLowerCase());
    await reply(
      `Siz endi ${inviter.name} bilan doʻstsiz! Haftalik reytingda kim oldinda ekanini saytda yoki ilovada koʻring.`,
    );
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    const text =
      error.code === 'SELF_INVITE'
        ? 'Bu sizning shaxsiy taklif havolangiz. Uni doʻstlaringizga yuboring.'
        : error.code === 'FRIEND_LIMIT'
          ? 'Doʻstlar soni chegarasiga yetildi (200 ta).'
          : 'Taklif havolasi topilmadi yoki eskirgan.';
    await reply(text);
  }
}
