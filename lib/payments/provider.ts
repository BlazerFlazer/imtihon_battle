import 'server-only';
import { paymentCardEnv } from '@/lib/env.server';
import { maskCardNumber } from '@/lib/shared/format';
import type { CardDisplay, PaymentProviderId } from '@/lib/shared/payments';

/**
 * A way to pay for PRO. Approving and rejecting are provider-agnostic (lib/payments/service.ts),
 * so adding Payme, Click or Telegram Stars later means a new provider whose webhook calls
 * `approvePayment`, not a second fulfilment path.
 */
export interface PaymentProvider {
  readonly id: PaymentProviderId;
  /** "admin_review": a person checks a receipt. "provider_webhook": the provider confirms. */
  readonly confirmation: 'admin_review' | 'provider_webhook';
  /** False when the provider's environment variables are missing. */
  isConfigured(): boolean;
}

export interface ManualCardProvider extends PaymentProvider {
  readonly id: 'MANUAL_CARD';
  /** Safe to render: the number is masked. */
  display(): CardDisplay | null;
  /** The full number, returned only by POST /api/payments/card for an open payment. */
  cardNumber(): string | null;
}

export const manualCardProvider: ManualCardProvider = {
  id: 'MANUAL_CARD',
  confirmation: 'admin_review',
  isConfigured: () => paymentCardEnv() !== null,
  display() {
    const card = paymentCardEnv();
    if (!card) return null;
    return {
      type: card.PAYMENT_CARD_TYPE,
      masked: maskCardNumber(card.PAYMENT_CARD_NUMBER),
      holder: card.PAYMENT_CARD_HOLDER,
    };
  },
  cardNumber: () => paymentCardEnv()?.PAYMENT_CARD_NUMBER ?? null,
};

export const paymentProviders: readonly PaymentProvider[] = [manualCardProvider];
