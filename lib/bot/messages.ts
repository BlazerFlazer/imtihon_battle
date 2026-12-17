import type { InlineKeyboardMarkup } from 'grammy/types';
import type { PaymentRequest, User } from '@/lib/db';
import type { Locale } from '@/lib/shared/constants';
import { formatDateTime, formatDay, formatUzs } from '@/lib/shared/format';
import {
  paymentCallbackData,
  REJECT_REASONS,
  rejectReasonCodeOf,
  type RejectReasonCode,
} from '@/lib/shared/payments';
import { botTranslator, type BotTranslator } from './i18n';

type PaymentFields = Pick<
  PaymentRequest,
  'id' | 'months' | 'amount' | 'status' | 'submittedAt' | 'reviewedAt' | 'rejectReason'
>;
type UserFields = Pick<User, 'firstName' | 'lastName' | 'username' | 'telegramId' | 'proUntil'>;

export type InlineKeyboard = InlineKeyboardMarkup;

/** Everything user-supplied goes through this before parse_mode HTML. */
export function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function fullName(user: UserFields): string {
  return [user.firstName, user.lastName].filter(Boolean).join(' ');
}

/** A stored reason in the reader's language (preset reasons are stored as their Uzbek text). */
function reasonText(t: BotTranslator, reason: string): string {
  const code = rejectReasonCodeOf(reason);
  return code ? t(`common.rejectReason.${code}`) : reason;
}

/** Admin-side caption under the receipt; `decision` is appended once reviewed. */
export function adminPaymentCaption(
  payment: PaymentFields,
  user: UserFields,
  reviewer?: string,
  locale: Locale = 'uz',
): string {
  const t = botTranslator(locale);
  const who = user.username
    ? `${escapeHtml(fullName(user))} (@${escapeHtml(user.username)})`
    : escapeHtml(fullName(user));
  const lines = [
    t('bot.payment.new', {
      title: `<b>${t('bot.payment.newTitle')}</b>`,
      plan: t('common.proMonths', { count: payment.months }),
    }),
    t('bot.payment.amount', { amount: `<b>${formatUzs(payment.amount, locale)}</b>` }),
    t('bot.payment.user', { who, id: `<code>${user.telegramId}</code>` }),
  ];
  if (payment.submittedAt) {
    lines.push(t('bot.payment.sent', { date: formatDateTime(payment.submittedAt, locale) }));
  }
  lines.push(t('bot.payment.request', { id: `<code>${payment.id}</code>` }));

  const by = reviewer ? ` — ${escapeHtml(reviewer)}` : '';
  const at = payment.reviewedAt ? `, ${formatDateTime(payment.reviewedAt, locale)}` : '';
  if (payment.status === 'APPROVED') {
    lines.push('', `✅ <b>${t('bot.payment.approved')}</b>${by}${at}`);
    if (user.proUntil) {
      lines.push(t('bot.payment.proActive', { date: formatDay(user.proUntil, locale) }));
    }
  } else if (payment.status === 'REJECTED') {
    lines.push('', `❌ <b>${t('bot.payment.rejected')}</b>${by}${at}`);
    if (payment.rejectReason) {
      lines.push(
        t('bot.payment.reason', { reason: escapeHtml(reasonText(t, payment.rejectReason)) }),
      );
    }
  }
  return lines.join('\n');
}

export function reviewKeyboard(paymentId: string, locale: Locale = 'uz'): InlineKeyboard {
  const t = botTranslator(locale);
  return {
    inline_keyboard: [
      [
        { text: t('bot.payment.approve'), callback_data: paymentCallbackData.approve(paymentId) },
        { text: t('bot.payment.reject'), callback_data: paymentCallbackData.askReason(paymentId) },
      ],
    ],
  };
}

export function reasonKeyboard(paymentId: string, locale: Locale = 'uz'): InlineKeyboard {
  const t = botTranslator(locale);
  const codes = Object.keys(REJECT_REASONS) as RejectReasonCode[];
  return {
    inline_keyboard: [
      ...codes.map((code) => [
        {
          text: t(`admin.payments.reasons.${code}`),
          callback_data: paymentCallbackData.reject(paymentId, code),
        },
      ]),
      [{ text: t('bot.payment.back'), callback_data: paymentCallbackData.back(paymentId) }],
    ],
  };
}

export function receiptReceivedText(payment: PaymentFields, locale: Locale = 'uz'): string {
  const t = botTranslator(locale);
  return [
    `🧾 <b>${t('bot.payment.receivedTitle')}</b>`,
    t('bot.payment.receivedPlan', {
      plan: t('common.proMonths', { count: payment.months }),
      amount: formatUzs(payment.amount, locale),
    }),
    t('bot.payment.receivedText'),
  ].join('\n');
}

export function paymentApprovedText(user: UserFields, locale: Locale = 'uz'): string {
  const t = botTranslator(locale);
  const until = user.proUntil
    ? ` ${t('bot.payment.approvedUntil', { date: formatDay(user.proUntil, locale) })}`
    : '';
  return [
    `🎉 <b>${t('bot.payment.approvedTitle')}</b>${until}`,
    t('bot.payment.approvedText'),
  ].join('\n');
}

export function paymentRejectedText(payment: PaymentFields, locale: Locale = 'uz'): string {
  const t = botTranslator(locale);
  return [
    `❌ <b>${t('bot.payment.rejectedTitle')}</b>`,
    payment.rejectReason
      ? t('bot.payment.reason', { reason: escapeHtml(reasonText(t, payment.rejectReason)) })
      : '',
    '',
    t('bot.payment.rejectedText'),
  ]
    .filter((line, index) => line !== '' || index === 2)
    .join('\n');
}
