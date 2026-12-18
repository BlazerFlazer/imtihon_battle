import 'server-only';
import { ApiError } from '@/lib/api/errors';
import { db, type User } from '@/lib/db';
import { receiptStore } from '@/lib/storage/receipts';

/**
 * Deletes an account for good: the user row and, through the schema's cascades, every answer,
 * attempt, battle they hosted, friendship, badge, report and payment request, then the receipt
 * images in storage. A receipt still waiting for review blocks it, so nobody loses a payment
 * that is about to be approved.
 */
export async function deleteAccount(user: Pick<User, 'id'>): Promise<void> {
  const pending = await db.paymentRequest.count({
    where: { userId: user.id, status: 'PENDING', submittedAt: { not: null } },
  });
  if (pending > 0) throw new ApiError(409, 'PAYMENT_PENDING');

  const receipts = await db.paymentRequest.findMany({
    where: { userId: user.id, receiptUrl: { not: null } },
    select: { receiptUrl: true },
  });
  await db.user.delete({ where: { id: user.id } });

  const keys = receipts.flatMap((row) => (row.receiptUrl ? [row.receiptUrl] : []));
  try {
    await receiptStore().remove(keys);
  } catch (error) {
    // The account is already gone; leftover images are private and can be cleared by hand.
    console.error('Receipt cleanup after account deletion failed', error);
  }
}
