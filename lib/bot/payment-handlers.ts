import 'server-only';
import { GrammyError, type CallbackQueryContext, type Composer, type Context } from 'grammy';
import { db } from '@/lib/db';
import { approvePayment, rejectPayment, type ReviewOutcome } from '@/lib/payments/service';
import { parsePaymentCallback } from '@/lib/shared/payments';
import { isTelegramAdmin } from './admins';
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

async function showOutcome(ctx: Ctx, result: Exclude<ReviewOutcome, { outcome: 'missing' }>) {
  const reviewer =
    result.outcome === 'done'
      ? ctx.from.username
        ? `@${ctx.from.username}`
        : ctx.from.first_name
      : undefined;
  await editAlert(ctx, adminPaymentCaption(result.payment, result.user, reviewer));
}

async function handle(ctx: Ctx): Promise<void> {
  const parsed = parsePaymentCallback(ctx.callbackQuery.data);
  if (!parsed) {
    await ctx.answerCallbackQuery({ text: 'Nomaʼlum amal.' });
    return;
  }
  if (!(await isTelegramAdmin(ctx.from.id))) {
    await ctx.answerCallbackQuery({
      text: 'Bu tugmalar faqat administratorlar uchun.',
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
      await ctx.answerCallbackQuery({ text: 'Soʻrov topilmadi.' });
      return;
    }
    const { user, ...rest } = payment;
    if (rest.status !== 'PENDING') {
      await showOutcome(ctx, { outcome: 'already', payment: rest, user });
      await ctx.answerCallbackQuery({ text: 'Bu soʻrov allaqachon koʻrib chiqilgan.' });
      return;
    }
    const caption = adminPaymentCaption(rest, user);
    await editAlert(
      ctx,
      caption,
      parsed.action === 'askReason' ? reasonKeyboard(paymentId) : reviewKeyboard(paymentId),
    );
    await ctx.answerCallbackQuery(parsed.action === 'askReason' ? { text: 'Sababni tanlang' } : {});
    return;
  }

  const result =
    parsed.action === 'approve'
      ? await approvePayment(paymentId, reviewer)
      : await rejectPayment(paymentId, reviewer, parsed.reason);
  if (result.outcome === 'missing') {
    await ctx.answerCallbackQuery({ text: 'Soʻrov topilmadi.' });
    return;
  }
  await showOutcome(ctx, result);
  if (result.outcome === 'already') {
    await ctx.answerCallbackQuery({ text: 'Bu soʻrov allaqachon koʻrib chiqilgan.' });
    return;
  }
  const approved = result.payment.status === 'APPROVED';
  await ctx.answerCallbackQuery({ text: approved ? 'PRO yoqildi ✅' : 'Rad etildi' });
  await notifyUser(
    result.user,
    approved ? paymentApprovedText(result.user) : paymentRejectedText(result.payment),
    paymentLinkKeyboard(paymentId),
  );
}

export function registerPaymentHandlers(bot: Composer<Context>): void {
  bot.callbackQuery(/^pay:/, async (ctx) => {
    try {
      await handle(ctx);
    } catch (error) {
      console.error('[bot] payment callback failed', error);
      await ctx
        .answerCallbackQuery({ text: 'Xatolik yuz berdi. Qayta urinib koʻring.', show_alert: true })
        .catch(() => undefined);
    }
  });
}
