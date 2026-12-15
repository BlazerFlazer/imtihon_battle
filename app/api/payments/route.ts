import { after } from 'next/server';
import { z } from 'zod';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, assertSameOrigin, noStoreJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { notifyNewReceipt } from '@/lib/bot/notify';
import { manualCardProvider } from '@/lib/payments/provider';
import { listPayments, submitReceipt, toPaymentView } from '@/lib/payments/service';
import { PRO_PLAN_IDS } from '@/lib/shared/constants';
import { RECEIPT_MAX_BYTES } from '@/lib/shared/payments';

export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  const payments = await listPayments(user.id);
  return noStoreJson({ items: payments.map(toPaymentView) });
});

const planSchema = z.enum(PRO_PLAN_IDS);

/** multipart/form-data: plan + receipt (JPG/PNG/WEBP, ≤ 4 MB). */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await enforceRateLimit(`payment-submit:${user.id}`, { limit: 6, windowSeconds: 600 });
  if (!manualCardProvider.isConfigured()) throw new ApiError(503, 'PAYMENTS_UNAVAILABLE');

  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > RECEIPT_MAX_BYTES + 64 * 1024) throw new ApiError(413, 'RECEIPT_TOO_LARGE');
  if (!request.headers.get('content-type')?.includes('multipart/form-data')) {
    throw new ApiError(415, 'BAD_REQUEST', 'Content-Type must be multipart/form-data');
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new ApiError(400, 'BAD_REQUEST');
  }
  const plan = planSchema.safeParse(form.get('plan'));
  const receipt = form.get('receipt');
  if (!plan.success || !(receipt instanceof File) || receipt.size === 0) {
    throw new ApiError(400, 'BAD_REQUEST');
  }

  const payment = await submitReceipt(user, plan.data, receipt);
  // Telegram calls run after the response, so a slow Bot API never delays the user.
  after(() => notifyNewReceipt(payment.id).catch((error) => console.error('[bot]', error)));
  return noStoreJson(toPaymentView(payment), { status: 201 });
});
