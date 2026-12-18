import 'server-only';
import { GrammyError, InputFile } from 'grammy';
import { db } from '@/lib/db';
import { receiptStore } from '@/lib/storage/receipts';
import type { Locale } from '@/lib/shared/constants';
import { RECEIPT_TYPES } from '@/lib/shared/payments';
import { adminChatIds } from './admins';
import { botApi } from './api';
import { botLocale, botTranslator } from './i18n';
import { adminPaymentCaption, reviewKeyboard } from './messages';

/** Saved language of each admin chat (Uzbek for an env-only admin who never signed in). */
async function adminLocales(chatIds: bigint[]): Promise<Map<bigint, Locale>> {
  const users = await db.user.findMany({
    where: { telegramId: { in: chatIds } },
    select: { telegramId: true, language: true },
  });
  return new Map(users.map((user) => [user.telegramId, botLocale(user.language)]));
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
  const api = botApi();
  const chatIds = await adminChatIds();
  const locales = await adminLocales(chatIds);

  for (const chatId of chatIds) {
    const chat = chatId.toString();
    const locale = locales.get(chatId) ?? 'uz';
    const caption = adminPaymentCaption(payment, payment.user, undefined, locale);
    const options = {
      caption,
      parse_mode: 'HTML' as const,
      reply_markup: reviewKeyboard(paymentId, locale),
    };
    try {
      if (!receipt) {
        await api.sendMessage(
          chat,
          `${caption}\n\n${botTranslator(locale)('bot.payment.fileMissing')}`,
          {
            parse_mode: 'HTML',
            reply_markup: options.reply_markup,
          },
        );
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
}
