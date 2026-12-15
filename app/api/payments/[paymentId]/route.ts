import { notFound } from '@/lib/api/errors';
import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { getUserPayment, toPaymentView } from '@/lib/payments/service';

export const GET = apiRoute<{ params: Promise<{ paymentId: string }> }>(
  async (request, { params }) => {
    const user = await requireUser(request);
    const payment = await getUserPayment(user.id, (await params).paymentId);
    if (!payment) throw notFound();
    return noStoreJson(toPaymentView(payment));
  },
);
