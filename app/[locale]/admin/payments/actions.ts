'use server';

import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { getTranslations } from 'next-intl/server';
import { adminAction, AdminError, type ActionResult } from '@/lib/admin/guard';
import { paymentApprovedText, paymentRejectedText } from '@/lib/bot/messages';
import { botLocale } from '@/lib/bot/i18n';
import { notifyUser, paymentLinkKeyboard } from '@/lib/bot/notify';
import { approvePayment, rejectPayment } from '@/lib/payments/service';
import { isRejectReasonCode } from '@/lib/shared/payments';

/** Same review as the bot buttons: first decision wins, the user is told in Telegram. */
export async function reviewPayment(id: string, decision: string): Promise<ActionResult> {
  return adminAction(async (admin) => {
    const t = await getTranslations('admin');
    let result;
    if (decision === 'approve') result = await approvePayment(id, admin.telegramId);
    else if (isRejectReasonCode(decision))
      result = await rejectPayment(id, admin.telegramId, decision);
    else throw new AdminError(t('errors.badDecision'));
    if (result.outcome === 'missing') throw new AdminError(t('errors.requestMissing'));
    revalidatePath('/admin/payments');
    if (result.outcome === 'already') return t('payments.already');
    const approved = result.payment.status === 'APPROVED';
    const { user, payment } = result;
    const locale = botLocale(user.language);
    after(() =>
      notifyUser(
        user,
        approved ? paymentApprovedText(user, locale) : paymentRejectedText(payment, locale),
        paymentLinkKeyboard(id, locale),
      ),
    );
    return approved ? t('payments.approvedDone') : t('payments.rejectedDone');
  });
}
