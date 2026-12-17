import 'server-only';
import { GrammyError, type CallbackQueryContext, type Composer, type Context } from 'grammy';
import { db } from '@/lib/db';
import { approvePayment, rejectPayment, type ReviewOutcome } from '@/lib/payments/service';
import type { Locale } from '@/lib/shared/constants';
import { parsePaymentCallback } from '@/lib/shared/payments';
import { isTelegramAdmin } from './admins';
import { botLocale, botTranslator } from './i18n';
import {
  adminPaymentCaption,
  paymentApprovedText,
  paymentRejectedText,
  reasonKeyboard,
  reviewKeyboard,
  type InlineKeyboard,
} from './messages';
import { notifyUser, paymentLinkKeyboard } from './notify';

type Ctx = CallbackQueryContext<Context>;

/** Replaces the alert text (caption for receipts, text when the file was missing). */
async function editAlert(
  ctx: Ctx,
  html: string,
  keyboard: InlineKeyboard = { inline_keyboard: [] },
) {
  const message = ctx.callbackQuery.message;
  const hasMedia = message !== undefined && ('photo' in message || 'document' in message);
  try {
    if (hasMedia) {
      await ctx.editMessageCaption({ caption: html, parse_mode: 'HTML', reply_markup: keyboard });
    } else {
      await ctx.editMessageText(html, { parse_mode: 'HTML', reply_markup: keyboard });
    }
  } catch (error) {
    if (error instanceof GrammyError && error.description.includes('message is not modified'))
      return;
    throw error;
  }
}

/** The pressing admin's saved language, else a guess from Telegram. */
async function reviewerLocale(ctx: Ctx) {
  const saved = await db.user.findUnique({
    where: { telegramId: BigInt(ctx.from.id) },
    select: { language: true },
  });
  return botLocale(saved?.language, ctx.from.language_code);
}

async function showOutcome(
  ctx: Ctx,
  result: Exclude<ReviewOutcome, { outcome: 'missing' }>,
  locale: Locale,
) {
  const reviewer =
    result.outcome === 'done'
      ? ctx.from.username
        ? `@${ctx.from.username}`
        : ctx.from.first_name
      : undefined;
  await editAlert(ctx, adminPaymentCaption(result.payment, result.user, reviewer, locale));
}

async function handle(ctx: Ctx): Promise<void> {
  const locale = await reviewerLocale(ctx);
  const t = botTranslator(locale);
  const parsed = parsePaymentCallback(ctx.callbackQuery.data);
  if (!parsed) {
    await ctx.answerCallbackQuery({ text: t('bot.payment.unknown') });
    return;
  }
  if (!(await isTelegramAdmin(ctx.from.id))) {
    await ctx.answerCallbackQuery({
      text: t('bot.payment.adminOnly'),
      show_alert: true,
    });
    return;
  }
  const reviewer = BigInt(ctx.from.id);
  const { paymentId } = parsed;

  if (parsed.action === 'askReason' || parsed.action === 'back') {
    const payment = await db.paymentRequest.findUnique({
      where: { id: paymentId },
      include: { user: true },
    });
    if (!payment) {
      await ctx.answerCallbackQuery({ text: t('admin.errors.requestMissing') });
      return;
    }
    const { user, ...rest } = payment;
    if (rest.status !== 'PENDING') {
      await showOutcome(ctx, { outcome: 'already', payment: rest, user }, locale);
      await ctx.answerCallbackQuery({ text: t('admin.payments.already') });
      return;
    }
    const caption = adminPaymentCaption(rest, user, undefined, locale);
    await editAlert(
      ctx,
      caption,
      parsed.action === 'askReason'
        ? reasonKeyboard(paymentId, locale)
        : reviewKeyboard(paymentId, locale),
    );
    await ctx.answerCallbackQuery(
      parsed.action === 'askReason' ? { text: t('bot.payment.pickReason') } : {},
    );
    return;
  }

  const result =
    parsed.action === 'approve'
      ? await approvePayment(paymentId, reviewer)
      : await rejectPayment(paymentId, reviewer, parsed.reason);
  if (result.outcome === 'missing') {
    await ctx.answerCallbackQuery({ text: t('admin.errors.requestMissing') });
    return;
  }
  await showOutcome(ctx, result, locale);
  if (result.outcome === 'already') {
    await ctx.answerCallbackQuery({ text: t('admin.payments.already') });
    return;
  }
  const approved = result.payment.status === 'APPROVED';
  await ctx.answerCallbackQuery({
    text: approved ? t('bot.payment.proOn') : t('admin.payments.rejectedDone'),
  });
  const userLocale = botLocale(result.user.language);
  await notifyUser(
    result.user,
    approved
      ? paymentApprovedText(result.user, userLocale)
      : paymentRejectedText(result.payment, userLocale),
    paymentLinkKeyboard(paymentId, userLocale),
  );
}

export function registerPaymentHandlers(bot: Composer<Context>): void {
  bot.callbackQuery(/^pay:/, async (ctx) => {
    try {
      await handle(ctx);
    } catch (error) {
      console.error('[bot] payment callback failed', error);
      await ctx
        .answerCallbackQuery({
          text: botTranslator(botLocale(null, ctx.from.language_code))('bot.payment.failed'),
          show_alert: true,
        })
        .catch(() => undefined);
    }
  });
}
