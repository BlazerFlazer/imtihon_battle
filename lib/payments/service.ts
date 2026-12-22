import 'server-only';
import { randomBytes } from 'node:crypto';
import { ApiError } from '@/lib/api/errors';
import { db, type PaymentRequest, type User } from '@/lib/db';
import { receiptStore } from '@/lib/storage/receipts';
import type { ProPlanId } from '@/lib/shared/constants';
import {
  detectReceiptType,
  RECEIPT_MAX_BYTES,
  RECEIPT_TYPES,
  REJECT_REASONS,
  type PaymentView,
  type RejectReasonCode,
} from '@/lib/shared/payments';
import { extendProUntil, getProPlan } from '@/lib/shared/pricing';

export function toPaymentView(payment: PaymentRequest): PaymentView {
  return {
    id: payment.id,
    plan: payment.plan as ProPlanId,
    months: payment.months,
    amount: payment.amount,
    status: payment.status,
    submitted: payment.submittedAt !== null,
    submittedAt: payment.submittedAt?.toISOString() ?? null,
    reviewedAt: payment.reviewedAt?.toISOString() ?? null,
    rejectReason: payment.rejectReason,
    createdAt: payment.createdAt.toISOString(),
  };
}

/** Submitted payments, newest first (unsubmitted checkouts are not shown). */
export async function listPayments(userId: string, take = 20): Promise<PaymentRequest[]> {
  return db.paymentRequest.findMany({
    where: { userId, submittedAt: { not: null } },
    orderBy: { submittedAt: 'desc' },
    take,
  });
}

export async function getUserPayment(userId: string, id: string): Promise<PaymentRequest | null> {
  return db.paymentRequest.findFirst({ where: { id, userId } });
}

/** The payment waiting for an admin, if any. A user can have only one at a time. */
export async function getPendingSubmitted(userId: string): Promise<PaymentRequest | null> {
  return db.paymentRequest.findFirst({
    where: { userId, status: 'PENDING', submittedAt: { not: null } },
    orderBy: { submittedAt: 'desc' },
  });
}

/**
 * Opens (or reuses) the user's checkout for a plan. The amount always comes from the server's
 * price list. Refused while an earlier receipt is still waiting for review.
 */
export async function openPayment(user: User, planId: ProPlanId): Promise<PaymentRequest> {
  const plan = getProPlan(planId);
  const pending = await db.paymentRequest.findMany({
    where: { userId: user.id, status: 'PENDING', provider: 'MANUAL_CARD' },
    orderBy: { createdAt: 'desc' },
  });
  if (pending.some((payment) => payment.submittedAt !== null)) {
    throw new ApiError(409, 'PAYMENT_PENDING');
  }
  const draft = pending[0];
  const data = { plan: plan.id, months: plan.months, amount: plan.priceUzs };
  if (!draft) {
    return db.paymentRequest.create({
      data: { ...data, userId: user.id, provider: 'MANUAL_CARD' },
    });
  }
  if (draft.plan === plan.id && draft.amount === plan.priceUzs) return draft;
  return db.paymentRequest.update({ where: { id: draft.id }, data });
}

/** Stores the receipt privately and marks the payment as submitted for review. */
export async function submitReceipt(
  user: User,
  planId: ProPlanId,
  file: File,
): Promise<PaymentRequest> {
  if (file.size > RECEIPT_MAX_BYTES) throw new ApiError(413, 'RECEIPT_TOO_LARGE');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectReceiptType(bytes);
  if (!type) throw new ApiError(415, 'RECEIPT_INVALID');

  const payment = await openPayment(user, planId);
  const key = `${user.id}/${payment.id}-${randomBytes(6).toString('hex')}.${RECEIPT_TYPES[type]}`;
  await receiptStore().put(key, bytes, type);

  // Conditional update: of two simultaneous uploads only one wins.
  const claimed = await db.paymentRequest.updateMany({
    where: { id: payment.id, status: 'PENDING', submittedAt: null },
    data: { receiptUrl: key, submittedAt: new Date() },
  });
  if (claimed.count === 0) throw new ApiError(409, 'PAYMENT_PENDING');
  return db.paymentRequest.findUniqueOrThrow({ where: { id: payment.id } });
}

export type ReviewOutcome =
  { outcome: 'done' | 'already'; payment: PaymentRequest; user: User } | { outcome: 'missing' };

async function reviewerId(telegramId: bigint): Promise<string | null> {
  const reviewer = await db.user.findUnique({ where: { telegramId }, select: { id: true } });
  return reviewer?.id ?? null;
}

async function current(id: string): Promise<ReviewOutcome> {
  const payment = await db.paymentRequest.findUnique({ where: { id }, include: { user: true } });
  if (!payment) return { outcome: 'missing' };
  const { user, ...rest } = payment;
  return { outcome: 'already', payment: rest, user };
}

/**
 * Approves a submitted payment and extends PRO by the months that were bought, from whichever
 * is later: now or the current expiry. Safe to call twice — only the first call extends.
 */
export async function approvePayment(
  id: string,
  reviewerTelegramId: bigint,
): Promise<ReviewOutcome> {
  const reviewedById = await reviewerId(reviewerTelegramId);
  const result = await db.$transaction(async (tx) => {
    const claimed = await tx.paymentRequest.updateMany({
      where: { id, status: 'PENDING', submittedAt: { not: null } },
      data: { status: 'APPROVED', reviewedAt: new Date(), reviewedById },
    });
    if (claimed.count === 0) return null;
    const payment = await tx.paymentRequest.findUniqueOrThrow({ where: { id } });
    // Row lock: two approvals for the same user (different payments) extend one after the other.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${payment.userId} FOR UPDATE`;
    const owner = await tx.user.findUniqueOrThrow({ where: { id: payment.userId } });
    const user = await tx.user.update({
      where: { id: owner.id },
      data: { proUntil: extendProUntil(owner.proUntil, { months: payment.months }) },
    });
    return { outcome: 'done' as const, payment, user };
  });
  return result ?? current(id);
}

export async function rejectPayment(
  id: string,
  reviewerTelegramId: bigint,
  reason: RejectReasonCode,
): Promise<ReviewOutcome> {
  const reviewedById = await reviewerId(reviewerTelegramId);
  const claimed = await db.paymentRequest.updateMany({
    where: { id, status: 'PENDING', submittedAt: { not: null } },
    data: {
      status: 'REJECTED',
      reviewedAt: new Date(),
      reviewedById,
      rejectReason: REJECT_REASONS[reason].text,
    },
  });
  const state = await current(id);
  return claimed.count > 0 && state.outcome !== 'missing' ? { ...state, outcome: 'done' } : state;
}

/** Below this many approved payments no plan is called "most chosen": too few to mean anything. */
const MOST_CHOSEN_MIN_PAYMENTS = 5;

/**
 * The plan length (in months) people have actually paid for most often, from approved payments.
 * Null when there are too few payments or two plans tie, so the label is never made up.
 */
export async function mostChosenPlanMonths(): Promise<number | null> {
  const rows = await db.paymentRequest.groupBy({
    by: ['months'],
    where: { status: 'APPROVED' },
    _count: { _all: true },
  });
  const total = rows.reduce((sum, row) => sum + row._count._all, 0);
  if (total < MOST_CHOSEN_MIN_PAYMENTS) return null;
  const sorted = [...rows].sort((a, b) => b._count._all - a._count._all);
  const [first, second] = sorted;
  if (!first || (second && second._count._all === first._count._all)) return null;
  return first.months;
}
