import type { ProPlanId } from './constants';

export type PaymentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type PaymentProviderId = 'MANUAL_CARD' | 'PAYME' | 'CLICK' | 'TELEGRAM_STARS';
export type CardType = 'UZCARD' | 'HUMO';

/** A payment request as its owner sees it. */
export interface PaymentView {
  id: string;
  plan: ProPlanId;
  months: number;
  amount: number;
  status: PaymentStatus;
  /** False while the user has opened checkout but not uploaded a receipt yet. */
  submitted: boolean;
  submittedAt: string | null;
  reviewedAt: string | null;
  rejectReason: string | null;
  createdAt: string;
}

/** Card details safe to render: the number is masked. The full number is only copied on request. */
export interface CardDisplay {
  type: CardType;
  masked: string;
  holder: string;
}

export interface CardCopyResponse {
  paymentId: string;
  cardNumber: string;
}

/** Vercel caps request bodies at 4.5 MB. */
export const RECEIPT_MAX_BYTES = 4 * 1024 * 1024;

export const RECEIPT_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const;
export type ReceiptMimeType = keyof typeof RECEIPT_TYPES;

/** Identifies a receipt image by its first bytes; the browser-supplied MIME type is not trusted. */
export function detectReceiptType(bytes: Uint8Array): ReceiptMimeType | null {
  const at = (index: number) => bytes[index];
  if (at(0) === 0xff && at(1) === 0xd8 && at(2) === 0xff) return 'image/jpeg';
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((byte, index) => at(index) === byte)) return 'image/png';
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** Reasons an admin can pick when rejecting a receipt; the text is sent to the user. */
export const REJECT_REASONS = {
  amount: { button: 'Summa mos emas', text: 'Oʻtkazilgan summa tarif narxiga mos kelmadi.' },
  unreadable: { button: 'Chek oʻqilmaydi', text: 'Chek rasmi oʻqib boʻlmaydi yoki toʻliq emas.' },
  missing: { button: 'Toʻlov topilmadi', text: 'Bu toʻlov kartaga tushmagan.' },
  duplicate: { button: 'Takroriy chek', text: 'Bu chek avval ishlatilgan.' },
} as const;
export type RejectReasonCode = keyof typeof REJECT_REASONS;

export function isRejectReasonCode(value: string): value is RejectReasonCode {
  return Object.hasOwn(REJECT_REASONS, value);
}

/** Preset reasons are stored as their Uzbek text; this finds the code to show it in any language. */
export function rejectReasonCodeOf(text: string): RejectReasonCode | undefined {
  return (Object.keys(REJECT_REASONS) as RejectReasonCode[]).find(
    (code) => REJECT_REASONS[code].text === text,
  );
}

/** Bot callback data (≤ 64 bytes): pay:ok:<id>, pay:no:<id>, pay:rj:<id>:<reason>, pay:back:<id>. */
export type PaymentCallback =
  | { action: 'approve'; paymentId: string }
  | { action: 'askReason'; paymentId: string }
  | { action: 'reject'; paymentId: string; reason: RejectReasonCode }
  | { action: 'back'; paymentId: string };

export const paymentCallbackData = {
  approve: (id: string) => `pay:ok:${id}`,
  askReason: (id: string) => `pay:no:${id}`,
  reject: (id: string, reason: RejectReasonCode) => `pay:rj:${id}:${reason}`,
  back: (id: string) => `pay:back:${id}`,
};

export function parsePaymentCallback(data: string): PaymentCallback | null {
  const [prefix, action, paymentId, reason] = data.split(':');
  if (prefix !== 'pay' || !paymentId || !/^[a-z0-9]{10,40}$/.test(paymentId)) return null;
  if (action === 'ok' && reason === undefined) return { action: 'approve', paymentId };
  if (action === 'no' && reason === undefined) return { action: 'askReason', paymentId };
  if (action === 'back' && reason === undefined) return { action: 'back', paymentId };
  if (action === 'rj' && reason !== undefined && isRejectReasonCode(reason))
    return { action: 'reject', paymentId, reason };
  return null;
}
