import type { Metadata } from 'next';
import { Badge } from '@/components/ui/badge';
import { db } from '@/lib/db';
import { formatDateTimeUz, formatUzs } from '@/lib/shared/format';
import { REJECT_REASONS } from '@/lib/shared/payments';
import { ReviewButtons } from './_components/review-buttons';

export const metadata: Metadata = { title: 'Toʻlovlar' };
export const dynamic = 'force-dynamic';

const statusBadge = {
  PENDING: { label: 'Kutilmoqda', variant: 'warning' },
  APPROVED: { label: 'Tasdiqlangan', variant: 'success' },
  REJECTED: { label: 'Rad etilgan', variant: 'error' },
} as const;

export default async function AdminPaymentsPage() {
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
  const reasons = Object.entries(REJECT_REASONS).map(([code, reason]) => ({
    code,
    label: reason.button,
  }));

  const card = (payment: (typeof pending)[number], review: boolean) => {
    const name = [payment.user.firstName, payment.user.lastName].filter(Boolean).join(' ');
    const badge = statusBadge[payment.status];
    return (
      <li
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
              alt={`${name} cheki`}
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
            <Badge variant={badge.variant}>{badge.label}</Badge>
          </p>
          <p className="text-sm">
            <b>{payment.months} oy</b> · {formatUzs(payment.amount)}
          </p>
          <p className="text-xs text-muted-foreground">
            Yuborilgan: {payment.submittedAt ? formatDateTimeUz(payment.submittedAt) : '—'}
            {payment.reviewedAt
              ? ` · Koʻrib chiqilgan: ${formatDateTimeUz(payment.reviewedAt)}`
              : ''}
          </p>
          {payment.rejectReason ? (
            <p className="text-sm text-error-ink">{payment.rejectReason}</p>
          ) : null}
          {review ? <ReviewButtons id={payment.id} reasons={reasons} /> : null}
        </div>
      </li>
    );
  };

  return (
    <>
      <h1 className="text-2xl sm:text-[1.75rem]">Toʻlovlar</h1>
      <p className="mt-1 text-muted-foreground">
        Qaror shu yerda yoki botdagi tugmalarda qabul qilinadi — qaysi biri birinchi boʻlsa.
      </p>
      <h2 className="mt-6 text-lg">Tekshirish kerak ({pending.length})</h2>
      {pending.length === 0 ? (
        <p className="mt-2 rounded-card border-2 border-dashed border-border-strong/40 p-6 text-center font-hand text-xl leading-snug text-primary-ink">
          Yangi cheklar yoʻq.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {pending.map((payment) => card(payment, true))}
        </ul>
      )}
      <h2 className="mt-8 text-lg">Soʻnggi qarorlar</h2>
      <ul className="mt-3 flex flex-col gap-3">{recent.map((payment) => card(payment, false))}</ul>
    </>
  );
}
