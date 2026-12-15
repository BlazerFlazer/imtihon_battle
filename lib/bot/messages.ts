import type { InlineKeyboardMarkup } from 'grammy/types';
import type { PaymentRequest, User } from '@/lib/db';
import { formatDateTimeUz, formatDayUz, formatUzs } from '@/lib/shared/format';
import { paymentCallbackData, REJECT_REASONS, type RejectReasonCode } from '@/lib/shared/payments';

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

/** Admin-side caption under the receipt; `decision` is appended once reviewed. */
export function adminPaymentCaption(
  payment: PaymentFields,
  user: UserFields,
  reviewer?: string,
): string {
  const who = user.username
    ? `${escapeHtml(fullName(user))} (@${escapeHtml(user.username)})`
    : escapeHtml(fullName(user));
  const lines = [
    `💳 <b>Yangi toʻlov</b> · PRO ${payment.months} oy`,
    `Summa: <b>${formatUzs(payment.amount)}</b>`,
    `Foydalanuvchi: ${who} · ID <code>${user.telegramId}</code>`,
  ];
  if (payment.submittedAt) lines.push(`Yuborildi: ${formatDateTimeUz(payment.submittedAt)}`);
  lines.push(`Soʻrov: <code>${payment.id}</code>`);

  const by = reviewer ? ` — ${escapeHtml(reviewer)}` : '';
  const at = payment.reviewedAt ? `, ${formatDateTimeUz(payment.reviewedAt)}` : '';
  if (payment.status === 'APPROVED') {
    lines.push('', `✅ <b>Tasdiqlandi</b>${by}${at}`);
    if (user.proUntil) lines.push(`PRO ${formatDayUz(user.proUntil)}gacha faol.`);
  } else if (payment.status === 'REJECTED') {
    lines.push('', `❌ <b>Rad etildi</b>${by}${at}`);
    if (payment.rejectReason) lines.push(`Sabab: ${escapeHtml(payment.rejectReason)}`);
  }
  return lines.join('\n');
}

export function reviewKeyboard(paymentId: string): InlineKeyboard {
  return {
    inline_keyboard: [
      [
        { text: '✅ Tasdiqlash', callback_data: paymentCallbackData.approve(paymentId) },
        { text: '❌ Rad etish', callback_data: paymentCallbackData.askReason(paymentId) },
      ],
    ],
  };
}

export function reasonKeyboard(paymentId: string): InlineKeyboard {
  const reasons = Object.entries(REJECT_REASONS) as [
    RejectReasonCode,
    (typeof REJECT_REASONS)[RejectReasonCode],
  ][];
  return {
    inline_keyboard: [
      ...reasons.map(([code, reason]) => [
        { text: reason.button, callback_data: paymentCallbackData.reject(paymentId, code) },
      ]),
      [{ text: '⬅️ Orqaga', callback_data: paymentCallbackData.back(paymentId) }],
    ],
  };
}

export function receiptReceivedText(payment: PaymentFields): string {
  return [
    '🧾 <b>Chekingiz qabul qilindi.</b>',
    `PRO ${payment.months} oy — ${formatUzs(payment.amount)}.`,
    'Administrator tekshirgach, natijani shu yerda yuboramiz.',
  ].join('\n');
}

export function paymentApprovedText(user: UserFields): string {
  const until = user.proUntil ? ` Obuna ${formatDayUz(user.proUntil)}gacha amal qiladi.` : '';
  return [
    `🎉 <b>PRO faollashtirildi!</b>${until}`,
    'Cheksiz savollar, bosqichma-bosqich yechimlar va «Xatolar ustida ishlash» endi ochiq.',
  ].join('\n');
}

export function paymentRejectedText(payment: PaymentFields): string {
  return [
    '❌ <b>Toʻlov tasdiqlanmadi.</b>',
    payment.rejectReason ? `Sabab: ${escapeHtml(payment.rejectReason)}` : '',
    '',
    'Xato deb hisoblasangiz, @policecoding ga yozing. Qayta toʻlash uchun PRO boʻlimini oching.',
  ]
    .filter((line, index) => line !== '' || index === 2)
    .join('\n');
}
