import 'server-only';
import { GrammyError, InputFile } from 'grammy';
import { db, type User } from '@/lib/db';
import { publicAppUrl } from '@/lib/env.server';
import { receiptStore } from '@/lib/storage/receipts';
import { RECEIPT_TYPES } from '@/lib/shared/payments';
import { adminChatIds } from './admins';
import { botApi } from './api';
import {
  adminPaymentCaption,
  receiptReceivedText,
  reviewKeyboard,
  type InlineKeyboard,
} from './messages';

/** Link button back to the payment's page; only on HTTPS deployments (Telegram refuses others). */
export function paymentLinkKeyboard(paymentId: string): InlineKeyboard | undefined {
  const base = publicAppUrl();
  if (!base) return undefined;
  return {
    inline_keyboard: [[{ text: 'Toʻlovni koʻrish', url: `${base}/pro/payments/${paymentId}` }]],
  };
}

/** Messages a user; failures (bot blocked, never started) are logged, not thrown. */
export async function notifyUser(
  user: Pick<User, 'id' | 'telegramId' | 'isBanned'>,
  html: string,
  replyMarkup?: InlineKeyboard,
): Promise<void> {
  if (user.isBanned) return;
  try {
    await botApi().sendMessage(user.telegramId.toString(), html, {
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    });
  } catch (error) {
    if (error instanceof GrammyError && error.error_code === 403) {
      await db.user.update({ where: { id: user.id }, data: { botStarted: false } });
      return;
    }
    console.warn('[bot] could not message user', user.id, describe(error));
  }
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Sends the receipt with Approve / Reject buttons to every admin, then confirms to the user. */
export async function notifyNewReceipt(paymentId: string): Promise<void> {
  const payment = await db.paymentRequest.findUnique({
    where: { id: paymentId },
    include: { user: true },
  });
  if (!payment?.receiptUrl) return;
  const receipt = await receiptStore()
    .get(payment.receiptUrl)
    .catch((error: unknown) => {
      console.error('[bot] receipt read failed', paymentId, describe(error));
      return null;
    });
  const caption = adminPaymentCaption(payment, payment.user);
  const options = { caption, parse_mode: 'HTML' as const, reply_markup: reviewKeyboard(paymentId) };
  const api = botApi();

  for (const chatId of await adminChatIds()) {
    const chat = chatId.toString();
    try {
      if (!receipt) {
        await api.sendMessage(chat, `${caption}\n\n⚠️ Chek faylini oʻqib boʻlmadi.`, {
          parse_mode: 'HTML',
          reply_markup: options.reply_markup,
        });
        continue;
      }
      const file = () =>
        new InputFile(receipt.bytes, `chek-${paymentId}.${RECEIPT_TYPES[receipt.contentType]}`);
      try {
        await api.sendPhoto(chat, file(), options);
      } catch (error) {
        // Unusual dimensions or WEBP can be refused as a photo; a document always goes through.
        if (!(error instanceof GrammyError)) throw error;
        await api.sendDocument(chat, file(), options);
      }
    } catch (error) {
      console.error('[bot] admin alert failed', chat, describe(error));
    }
  }

  await notifyUser(payment.user, receiptReceivedText(payment), paymentLinkKeyboard(paymentId));
}
