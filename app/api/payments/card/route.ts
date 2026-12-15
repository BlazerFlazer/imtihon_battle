import { z } from 'zod';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { manualCardProvider } from '@/lib/payments/provider';
import { openPayment } from '@/lib/payments/service';
import { PRO_PLAN_IDS } from '@/lib/shared/constants';
import type { CardCopyResponse } from '@/lib/shared/payments';

const bodySchema = z.object({ plan: z.enum(PRO_PLAN_IDS) });

/**
 * The full card number, for the "Copy" button only. It is never rendered into a page or bundle:
 * it is returned to a signed-in user together with their open payment, and nowhere else.
 */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await enforceRateLimit(`payment-card:${user.id}`, { limit: 20, windowSeconds: 600 });
  const { plan } = await readJson(request, bodySchema);
  const cardNumber = manualCardProvider.cardNumber();
  if (!cardNumber) throw new ApiError(503, 'PAYMENTS_UNAVAILABLE');
  const payment = await openPayment(user, plan);
  return noStoreJson<CardCopyResponse>({ paymentId: payment.id, cardNumber });
});
