'use server';

import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { adminAction, AdminError, type ActionResult } from '@/lib/admin/guard';
import { paymentApprovedText, paymentRejectedText } from '@/lib/bot/messages';
import { notifyUser, paymentLinkKeyboard } from '@/lib/bot/notify';
import { approvePayment, rejectPayment } from '@/lib/payments/service';
import { isRejectReasonCode } from '@/lib/shared/payments';

/** Same review as the bot buttons: first decision wins, the user is told in Telegram. */
export async function reviewPayment(id: string, decision: string): Promise<ActionResult> {
  return adminAction(async (admin) => {
    let result;
    if (decision === 'approve') result = await approvePayment(id, admin.telegramId);
    else if (isRejectReasonCode(decision))
      result = await rejectPayment(id, admin.telegramId, decision);
    else throw new AdminError('Notoʻgʻri qaror.');
    if (result.outcome === 'missing') throw new AdminError('Soʻrov topilmadi.');
    revalidatePath('/admin/payments');
    if (result.outcome === 'already') return 'Bu soʻrov allaqachon koʻrib chiqilgan.';
    const approved = result.payment.status === 'APPROVED';
    const { user, payment } = result;
    after(() =>
      notifyUser(
        user,
        approved ? paymentApprovedText(user) : paymentRejectedText(payment),
        paymentLinkKeyboard(id),
      ),
    );
    return approved ? 'Tasdiqlandi: PRO yoqildi' : 'Rad etildi';
  });
}
