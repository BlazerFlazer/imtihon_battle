import 'server-only';
import { db } from '@/lib/db';
import { serverEnv } from '@/lib/env.server';

/** ADMIN_TELEGRAM_ID plus every user with the ADMIN role. */
export async function adminChatIds(): Promise<bigint[]> {
  const ids = new Set<bigint>();
  const fromEnv = serverEnv().ADMIN_TELEGRAM_ID;
  if (fromEnv) ids.add(fromEnv);
  const admins = await db.user.findMany({
    where: { role: 'ADMIN', isBanned: false },
    select: { telegramId: true },
  });
  for (const admin of admins) ids.add(admin.telegramId);
  return [...ids];
}

/** Decided by the Telegram id Telegram reports for the button press, never by message content. */
export async function isTelegramAdmin(telegramId: number): Promise<boolean> {
  const id = BigInt(telegramId);
  if (serverEnv().ADMIN_TELEGRAM_ID === id) return true;
  const user = await db.user.findUnique({
    where: { telegramId: id },
    select: { role: true, isBanned: true },
  });
  return user?.role === 'ADMIN' && !user.isBanned;
}
