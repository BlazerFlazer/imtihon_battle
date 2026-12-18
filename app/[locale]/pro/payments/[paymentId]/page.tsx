import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { notFound } from 'next/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { AppShell } from '@/components/app-shell';
import { Clock, X } from '@/components/icons';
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
  // The status as a flat chip: ink while waiting, green when approved, pink when rejected.
  const chip = {
    PENDING: { text: t('stampPending'), className: 'border-border-strong text-foreground' },
    APPROVED: {
      text: tc('paymentStatus.APPROVED'),
      className: 'border-success bg-success text-success-foreground',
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
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="title text-[2.5rem] sm:text-4xl">{t('metaTitle')}</h1>
          <span
            className={cn('rounded-xs border-2 px-2 py-0.5 text-sm font-semibold', chip.className)}
          >
            {chip.text}
          </span>
        </div>

        <section className="mt-8 border-t-2 border-border-strong pt-6" aria-live="polite">
          {status === 'PENDING' ? (
            <>
              <Clock className="size-10" />
              <h2 className="mt-4 title text-3xl">{t('pendingTitle')}</h2>
              <p className="mt-1 text-pretty text-ink-soft">
                {botUsername ? t('pendingTextBot') : t('pendingText')}
              </p>
              {botUsername ? (
                <Button asChild variant="secondary" className="mt-6">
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
              <h2 className="mt-4 title text-3xl">{t('approvedTitle')}</h2>
              <p className="mt-1 text-pretty text-ink-soft">
                {isProActive(user) && user.proUntil
                  ? t('approvedText', { date: formatDay(user.proUntil, locale) })
                  : t('approvedShort')}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button asChild>
                  <Link href={'/dashboard'}>{t('home')}</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href={'/practice/mistakes'}>{t('mistakes')}</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              <span className="grid size-12 place-items-center rounded-xs bg-error-strong text-white">
                <X className="size-7" />
              </span>
              <h2 className="mt-4 title text-3xl">{t('rejectedTitle')}</h2>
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
              <Button asChild className="mt-6">
                <Link href={`/pro/checkout?plan=${payment.plan}`}>{t('retry')}</Link>
              </Button>
            </>
          )}
        </section>

        <div className="mt-10 grid gap-6 sm:grid-cols-[1fr_auto]">
          <dl className="border-t border-border">
            {details.map(([label, value]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-4 border-b border-border py-3"
              >
                <dt className="text-ink-soft">{label}</dt>
                <dd className="text-right data font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <a
            href={`/api/payments/${payment.id}/receipt`}
            target="_blank"
            rel="noreferrer"
            className="group block self-start overflow-hidden rounded-sm border-2 border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid sm:w-40"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- private, cookie-authenticated image */}
            <img
              src={`/api/payments/${payment.id}/receipt`}
              alt={t('receiptAlt')}
              className="h-40 w-full object-cover transition-opacity group-hover:opacity-90"
            />
            <span className="block border-t-2 border-border-strong px-3 py-2 text-sm font-semibold underline-offset-4 group-hover:underline">
              {t('openReceipt')}
            </span>
          </a>
        </div>

        <p className="mt-8 text-sm text-ink-soft">{t('fair')}</p>
      </div>
    </AppShell>
  );
}
