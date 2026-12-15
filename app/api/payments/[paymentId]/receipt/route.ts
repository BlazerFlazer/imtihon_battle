import { db } from '@/lib/db';
import { notFound } from '@/lib/api/errors';
import { apiRoute } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { receiptStore } from '@/lib/storage/receipts';

/** The receipt image, for its owner and for admins. Served from private storage, never cached. */
export const GET = apiRoute<{ params: Promise<{ paymentId: string }> }>(
  async (request, { params }) => {
    const user = await requireUser(request);
    const payment = await db.paymentRequest.findUnique({
      where: { id: (await params).paymentId },
      select: { userId: true, receiptUrl: true },
    });
    const allowed = payment && (payment.userId === user.id || user.role === 'ADMIN');
    if (!allowed || !payment.receiptUrl) throw notFound();
    const receipt = await receiptStore().get(payment.receiptUrl);
    if (!receipt) throw notFound();
    return new Response(Buffer.from(receipt.bytes), {
      headers: {
        'Content-Type': receipt.contentType,
        'Cache-Control': 'private, no-store',
        'Content-Disposition': 'inline',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    });
  },
);
