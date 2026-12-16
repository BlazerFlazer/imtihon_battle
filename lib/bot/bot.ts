import 'server-only';
import { Bot } from 'grammy';
import { db } from '@/lib/db';
import { serverEnv, telegramApiRoot } from '@/lib/env.server';
import { FRIEND_START_PARAM_PREFIX } from '@/lib/friends/service';
import { handleFriendInvite } from './friend-handlers';
import { registerPaymentHandlers } from './payment-handlers';

let bot: Bot | null = null;

/** The webhook bot. Stage 9 adds the full command set and the Mini App menu. */
export function getBot(): Bot {
  if (bot) return bot;
  const instance = new Bot(serverEnv().TELEGRAM_BOT_TOKEN, {
    client: { apiRoot: telegramApiRoot() },
  });

  // Errors are logged and the update is acknowledged; a 500 would make Telegram resend it forever.
  const safe = instance.errorBoundary((error) => {
    console.error('[bot] update failed', error.error);
  });

  safe.command('start', async (ctx) => {
    if (!ctx.from) return;
    const payload = typeof ctx.match === 'string' ? ctx.match.trim() : '';
    if (payload.startsWith(FRIEND_START_PARAM_PREFIX)) {
      await handleFriendInvite(ctx.from, payload.slice(FRIEND_START_PARAM_PREFIX.length), (text) =>
        ctx.reply(text),
      );
      return;
    }
    // Starting the bot is what allows it to message the user (payment results, reminders).
    await db.user.updateMany({
      where: { telegramId: BigInt(ctx.from.id) },
      data: { botStarted: true },
    });
    await ctx.reply(
      'Imtihon Battle botiga xush kelibsiz! Toʻlov natijalari va eslatmalar shu yerga keladi.',
    );
  });

  registerPaymentHandlers(safe);
  bot = instance;
  return bot;
}
