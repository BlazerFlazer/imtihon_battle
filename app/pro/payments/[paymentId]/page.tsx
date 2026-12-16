import { CircleCheck, CircleX, Clock, Crown, LayoutDashboard, RotateCcw, Send } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { getUserPayment } from '@/lib/payments/service';
import { formatDateTimeUz, formatDayUz, formatUzs } from '@/lib/shared/format';
import { cn } from '@/lib/utils';
import { StatusPoller } from './_components/status-poller';

export const metadata: Metadata = { title: 'Toʻlov holati' };

export default async function PaymentStatusPage({
  params,
}: {
  params: Promise<{ paymentId: string }>;
}) {
  const { paymentId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/pro/payments/${paymentId}` as Route);
  const payment = await getUserPayment(user.id, paymentId);
  if (!payment) notFound();
  if (!payment.submittedAt) redirect(`/pro/checkout?plan=${payment.plan}` as Route);

  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
  const status = payment.status;
  const tone = {
    PENDING: 'bg-warning-soft',
    APPROVED: 'bg-success-soft',
    REJECTED: 'bg-error-soft',
  }[status];
  // The verdict is stamped on the receipt like an office stamp.
  const stamp = {
    PENDING: { text: 'Tekshiruvda', className: 'border-warning-ink text-warning-ink' },
    APPROVED: { text: 'Tasdiqlandi', className: 'border-success-ink text-success-ink' },
    REJECTED: { text: 'Rad etildi', className: 'border-error-ink text-error-ink' },
  }[status];

  const details: [string, string][] = [
    ['Tarif', `PRO ${payment.months} oy`],
    ['Summa', formatUzs(payment.amount)],
    ['Yuborildi', formatDateTimeUz(payment.submittedAt)],
  ];
  if (payment.reviewedAt) details.push(['Koʻrib chiqildi', formatDateTimeUz(payment.reviewedAt)]);

  return (
    <AppShell>
      {status === 'PENDING' ? <StatusPoller /> : null}
      <div className="max-w-2xl">
        <h1 className="font-display text-[1.75rem] leading-[1.15] sm:text-[2.25rem]">
          Toʻlov holati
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
              <h2 className="mt-3 text-xl">Chek tekshirilmoqda</h2>
              <p className="mt-1 text-pretty text-ink-soft">
                Administrator tasdiqlashi bilan PRO yoqiladi
                {botUsername ? ' va botga xabar keladi' : ''}. Sahifani yopishingiz mumkin.
              </p>
              {botUsername ? (
                <Button asChild variant="secondary" leftIcon={<Send />} className="mt-4">
                  <a
                    href={`https://t.me/${botUsername}?start=payment`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Botni ochish
                  </a>
                </Button>
              ) : null}
            </>
          ) : status === 'APPROVED' ? (
            <>
              <CircleCheck className="size-10 text-success-ink" aria-hidden="true" />
              <h2 className="mt-3 text-xl">PRO faollashtirildi</h2>
              <p className="mt-1 text-pretty text-ink-soft">
                {isProActive(user) && user.proUntil
                  ? `Obuna ${formatDayUz(user.proUntil)}gacha faol. Cheksiz savollar va bosqichma-bosqich yechimlar ochildi.`
                  : 'Toʻlov tasdiqlangan.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild leftIcon={<LayoutDashboard />}>
                  <Link href={'/dashboard' as Route}>Bosh sahifa</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href={'/practice/mistakes' as Route}>Xatolar ustida ishlash</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              <CircleX className="size-10 text-error-ink" aria-hidden="true" />
              <h2 className="mt-3 text-xl">Toʻlov tasdiqlanmadi</h2>
              {payment.rejectReason ? (
                <p className="mt-1 font-semibold text-pretty">Sabab: {payment.rejectReason}</p>
              ) : null}
              <p className="mt-1 text-pretty text-ink-soft">
                Xato deb hisoblasangiz,{' '}
                <a
                  href="https://t.me/policecoding"
                  target="_blank"
                  rel="noreferrer"
                  className="link-ink"
                >
                  @policecoding
                </a>{' '}
                ga yozing.
              </p>
              <Button asChild leftIcon={<RotateCcw />} className="mt-4">
                <Link href={`/pro/checkout?plan=${payment.plan}` as Route}>Qayta toʻlash</Link>
              </Button>
            </>
          )}
        </section>

        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
          <dl className="rounded-card border border-border bg-card p-5 shadow-md">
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
              alt="Yuborilgan chek"
              className="h-40 w-full object-cover transition-opacity group-hover:opacity-90"
            />
            <span className="block px-3 py-2 text-center text-sm font-bold">Chekni ochish</span>
          </a>
        </div>

        <p className="mt-6 flex items-center gap-2 text-sm text-ink-soft">
          <Crown className="size-4 text-primary-ink" aria-hidden="true" />
          PRO reytingda ustunlik bermaydi: reyting hamma uchun bir xil hisoblanadi.
        </p>
      </div>
    </AppShell>
  );
}
