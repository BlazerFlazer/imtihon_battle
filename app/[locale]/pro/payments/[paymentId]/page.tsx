import { CircleX, Clock, Crown, LayoutDashboard, RotateCcw, Send } from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { notFound } from 'next/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth/session';
import { isMiniApp } from '@/lib/tma/surface';
import { isProActive } from '@/lib/auth/users';
import { getUserPayment } from '@/lib/payments/service';
import { formatDateTime, formatDay, formatUzs } from '@/lib/shared/format';
import { rejectReasonCodeOf } from '@/lib/shared/payments';
import { cn } from '@/lib/utils';
import { ApprovedMark } from './_components/approved-mark';
import { StatusPoller } from './_components/status-poller';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pro.status');
  return { title: t('metaTitle'), robots: { index: false } };
}

export default async function PaymentStatusPage({
  params,
}: {
  params: Promise<{ paymentId: string }>;
}) {
  const { paymentId } = await params;
  // Payments happen on the website only; inside Telegram the PRO page shows the status.
  if (await isMiniApp()) return redirectTo('/pro');
  const user = await getCurrentUser();
  if (!user) return redirectTo(`/login?next=/pro/payments/${paymentId}`);
  const payment = await getUserPayment(user.id, paymentId);
  if (!payment) notFound();
  if (!payment.submittedAt) return redirectTo(`/pro/checkout?plan=${payment.plan}`);

  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
  const status = payment.status;
  const locale = await getLocale();
  const t = await getTranslations('pro.status');
  const tc = await getTranslations('common');
  const tone = {
    PENDING: 'bg-warning-soft',
    APPROVED: 'bg-success-soft',
    REJECTED: 'bg-error-soft',
  }[status];
  // The verdict is stamped on the receipt like an office stamp.
  const stamp = {
    PENDING: { text: t('stampPending'), className: 'border-warning-ink text-warning-ink' },
    APPROVED: {
      text: tc('paymentStatus.APPROVED'),
      className: 'border-success-ink text-success-ink',
    },
    REJECTED: { text: tc('paymentStatus.REJECTED'), className: 'border-error-ink text-error-ink' },
  }[status];

  const details: [string, string][] = [
    [t('plan'), tc('proMonths', { count: payment.months })],
    [t('amount'), formatUzs(payment.amount, locale)],
    [t('submitted'), formatDateTime(payment.submittedAt, locale)],
  ];
  if (payment.reviewedAt) {
    details.push([t('reviewed'), formatDateTime(payment.reviewedAt, locale)]);
  }
  const rejectCode = payment.rejectReason ? rejectReasonCodeOf(payment.rejectReason) : undefined;
  const rejectText = rejectCode ? tc(`rejectReason.${rejectCode}`) : payment.rejectReason;

  return (
    <AppShell>
      {status === 'PENDING' ? <StatusPoller /> : null}
      <div className="max-w-2xl">
        <h1 className="font-display text-[1.75rem] leading-[1.15] sm:text-[2.25rem]">
          {t('metaTitle')}
        </h1>

        <section
          className={cn(
            'relative mt-6 overflow-hidden rounded-card border-2 border-edge p-5 shadow-(--elev-sticker) sm:p-6',
            tone,
          )}
          aria-live="polite"
        >
          <span
            aria-hidden="true"
            className={cn(
              'absolute top-4 right-4 rotate-[8deg] rounded-[6px] border-[3px] px-2.5 py-1 font-display text-sm opacity-80 sm:text-base',
              stamp.className,
            )}
          >
            {stamp.text}
          </span>
          {status === 'PENDING' ? (
            <>
              <Clock className="size-10 text-warning-ink" aria-hidden="true" />
              <h2 className="mt-3 text-xl">{t('pendingTitle')}</h2>
              <p className="mt-1 text-pretty text-ink-soft">
                {botUsername ? t('pendingTextBot') : t('pendingText')}
              </p>
              {botUsername ? (
                <Button asChild variant="secondary" leftIcon={<Send />} className="mt-4">
                  <a
                    href={`https://t.me/${botUsername}?start=payment`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t('openBot')}
                  </a>
                </Button>
              ) : null}
            </>
          ) : status === 'APPROVED' ? (
            <>
              <ApprovedMark paymentId={payment.id} label={tc('paymentStatus.APPROVED')} />
              <h2 className="mt-3 text-xl">{t('approvedTitle')}</h2>
              <p className="mt-1 text-pretty text-ink-soft">
                {isProActive(user) && user.proUntil
                  ? t('approvedText', { date: formatDay(user.proUntil, locale) })
                  : t('approvedShort')}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild leftIcon={<LayoutDashboard />}>
                  <Link href={'/dashboard'}>{t('home')}</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href={'/practice/mistakes'}>{t('mistakes')}</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              <CircleX className="size-10 text-error-ink" aria-hidden="true" />
              <h2 className="mt-3 text-xl">{t('rejectedTitle')}</h2>
              {rejectText ? (
                <p className="mt-1 font-semibold text-pretty">
                  {t('reason', { reason: rejectText })}
                </p>
              ) : null}
              <p className="mt-1 text-pretty text-ink-soft">
                {t.rich('contact', {
                  link: (chunks) => (
                    <a
                      href="https://t.me/policecoding"
                      target="_blank"
                      rel="noreferrer"
                      className="link-ink"
                    >
                      {chunks}
                    </a>
                  ),
                })}
              </p>
              <Button asChild leftIcon={<RotateCcw />} className="mt-4">
                <Link href={`/pro/checkout?plan=${payment.plan}`}>{t('retry')}</Link>
              </Button>
            </>
          )}
        </section>

        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
          <dl className="shadow-md rounded-card border border-border bg-card p-5">
            {details.map(([label, value]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-4 border-b border-dashed border-border py-2.5 first:pt-0 last:border-0 last:pb-0"
              >
                <dt className="font-hand text-lg leading-none text-ink-soft">{label}</dt>
                <dd className="text-right font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          <a
            href={`/api/payments/${payment.id}/receipt`}
            target="_blank"
            rel="noreferrer"
            className="group block self-start overflow-hidden rounded-[6px] border-2 border-edge bg-card shadow-[2px_2px_0_var(--edge)] transition-transform hover:-rotate-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid sm:w-40"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated image */}
            <img
              src={`/api/payments/${payment.id}/receipt`}
              alt={t('receiptAlt')}
              className="h-40 w-full object-cover transition-opacity group-hover:opacity-90"
            />
            <span className="block px-3 py-2 text-center text-sm font-bold">
              {t('openReceipt')}
            </span>
          </a>
        </div>

        <p className="mt-6 flex items-center gap-2 text-sm text-ink-soft">
          <Crown className="size-4 text-primary-ink" aria-hidden="true" />
          {t('fair')}
        </p>
      </div>
    </AppShell>
  );
}
