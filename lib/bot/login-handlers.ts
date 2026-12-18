import 'server-only';
import type { Context } from 'grammy';
import { ApiError } from '@/lib/api/errors';
import { formatLoginCode, LOGIN_CODE_TTL_SECONDS } from '@/lib/auth/login-code';
import { issueLoginCode } from '@/lib/auth/login-code-service';
import { publicAppUrl } from '@/lib/env.server';
import { accountFor } from './commands';
import { botLocale, botTranslator } from './i18n';

/**
 * `/start login_<id>` from the website's "Get a code in the bot" link: sends this Telegram user a
 * one-time code for that browser's sign-in. Nothing about PRO or payments is said here.
 */
export async function handleLoginStart(ctx: Context, requestId: string): Promise<void> {
  if (!ctx.from) return;
  let user;
  try {
    user = await accountFor(ctx.from);
  } catch (error) {
    if (error instanceof ApiError && error.code === 'BANNED') {
      await ctx.reply(botTranslator(botLocale(null, ctx.from.language_code))('bot.login.banned'));
      return;
    }
    throw error;
  }
  const t = botTranslator(botLocale(user.language));
  const code = await issueLoginCode(requestId, user.id);
  if (!code) {
    await ctx.reply(t('bot.login.expired'));
    return;
  }
  const site = publicAppUrl()?.replace(/^https?:\/\//, '') ?? 'imtihon-battle.vercel.app';
  await ctx.reply(
    t('bot.login.code', {
      // Bold through the value: tags inside the message itself would be read as ICU rich text.
      code: `<b>${formatLoginCode(code)}</b>`,
      minutes: LOGIN_CODE_TTL_SECONDS / 60,
      site,
    }),
    { parse_mode: 'HTML', link_preview_options: { is_disabled: true } },
  );
}
