import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import { db } from '@/lib/db';
import { formatDateTime, formatUzs } from '@/lib/shared/format';
import { REJECT_REASONS, rejectReasonCodeOf, type RejectReasonCode } from '@/lib/shared/payments';
import { CollapseList } from '@/components/motion/collapse-list';
import { ReviewButtons } from './_components/review-buttons';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.payments');
  return { title: t('metaTitle') };
}
export const dynamic = 'force-dynamic';

const statusBadge = {
  PENDING: { label: 'pending', variant: 'warning' },
  APPROVED: { label: 'approved', variant: 'success' },
  REJECTED: { label: 'rejected', variant: 'error' },
} as const;

export default async function AdminPaymentsPage() {
  const locale = await getLocale();
  const t = await getTranslations('admin.payments');
  const tc = await getTranslations('common');
  const [pending, recent] = await Promise.all([
    db.paymentRequest.findMany({
      where: { status: 'PENDING', submittedAt: { not: null } },
      orderBy: { submittedAt: 'asc' },
      include: { user: true },
    }),
    db.paymentRequest.findMany({
      where: { status: { not: 'PENDING' } },
      orderBy: { reviewedAt: 'desc' },
      take: 30,
      include: { user: true },
    }),
  ]);
  const reasons = (Object.keys(REJECT_REASONS) as RejectReasonCode[]).map((code) => ({
    code,
    label: t(`reasons.${code}`),
  }));

  const reasonText = (text: string) => {
    const code = rejectReasonCodeOf(text);
    return code ? tc(`rejectReason.${code}`) : text;
  };

  const card = (payment: (typeof pending)[number], review: boolean) => {
    const name = [payment.user.firstName, payment.user.lastName].filter(Boolean).join(' ');
    const badge = statusBadge[payment.status];
    return (
      <div
        key={payment.id}
        className="flex flex-col gap-4 rounded-card border-2 border-border-strong bg-card p-4 sm:flex-row"
      >
        {payment.receiptUrl ? (
          <a
            href={`/api/payments/${payment.id}/receipt`}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/payments/${payment.id}/receipt`}
              alt={t('receiptOf', { name })}
              className="h-48 w-full rounded-field border border-border object-contain sm:w-40"
            />
          </a>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="flex flex-wrap items-center gap-2 font-bold">
            {name}
            {payment.user.username ? (
              <span className="text-sm font-normal text-muted-foreground">
                @{payment.user.username}
              </span>
            ) : null}
            <Badge variant={badge.variant}>{t(badge.label)}</Badge>
          </p>
          <p className="text-sm">
            <b>{tc('monthsN', { count: payment.months })}</b> · {formatUzs(payment.amount, locale)}
          </p>
          <p className="text-xs text-muted-foreground">
            {t('submitted', {
              date: payment.submittedAt ? formatDateTime(payment.submittedAt, locale) : '—',
            })}
            {payment.reviewedAt
              ? ` · ${t('reviewed', { date: formatDateTime(payment.reviewedAt, locale) })}`
              : ''}
          </p>
          {payment.rejectReason ? (
            <p className="text-sm text-error-ink">{reasonText(payment.rejectReason)}</p>
          ) : null}
          {review ? <ReviewButtons id={payment.id} reasons={reasons} /> : null}
        </div>
      </div>
    );
  };

  return (
    <>
      <h1 className="text-2xl sm:text-[1.75rem]">{t('metaTitle')}</h1>
      <p className="mt-1 text-muted-foreground">{t('intro')}</p>
      <h2 className="mt-6 text-lg">{t('toReview', { count: pending.length })}</h2>
      {/* A reviewed payment slides out of this list and the rest close up. */}
      <CollapseList
        className="mt-3 flex flex-col gap-3"
        items={pending.map((payment) => ({ key: payment.id, node: card(payment, true) }))}
      />
      {pending.length === 0 ? (
        <p className="mt-2 rounded-card border-2 border-dashed border-border-strong/40 p-6 text-center font-hand text-xl leading-snug text-primary-ink">
          {t('none')}
        </p>
      ) : null}
      <h2 className="mt-8 text-lg">{t('recent')}</h2>
      <CollapseList
        className="mt-3 flex flex-col gap-3"
        items={recent.map((payment) => ({ key: payment.id, node: card(payment, false) }))}
      />
    </>
  );
}
