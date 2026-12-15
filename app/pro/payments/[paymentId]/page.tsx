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
    PENDING: 'border-warning/40 bg-warning-soft/50',
    APPROVED: 'border-success/40 bg-success-soft/60',
    REJECTED: 'border-error/40 bg-error-soft/50',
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
        <h1 className="text-2xl font-extrabold sm:text-3xl">Toʻlov holati</h1>

        <section className={cn('mt-6 rounded-card border-2 p-5 sm:p-6', tone)} aria-live="polite">
          {status === 'PENDING' ? (
            <>
              <Clock className="size-10 text-warning" aria-hidden="true" />
              <h2 className="mt-3 text-xl font-extrabold">Chek tekshirilmoqda</h2>
              <p className="mt-1 text-pretty text-muted-foreground">
                Administrator tasdiqlashi bilan PRO yoqiladi
                {botUsername ? ' va botga xabar keladi' : ''}. Sahifani yopishingiz mumkin.
              </p>
              {botUsername ? (
                <Button asChild variant="outline" leftIcon={<Send />} className="mt-4">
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
              <CircleCheck className="size-10 text-success" aria-hidden="true" />
              <h2 className="mt-3 text-xl font-extrabold">PRO faollashtirildi</h2>
              <p className="mt-1 text-pretty text-muted-foreground">
                {isProActive(user) && user.proUntil
                  ? `Obuna ${formatDayUz(user.proUntil)}gacha faol. Cheksiz savollar va bosqichma-bosqich yechimlar ochildi.`
                  : 'Toʻlov tasdiqlangan.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild leftIcon={<LayoutDashboard />}>
                  <Link href={'/dashboard' as Route}>Bosh sahifa</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={'/practice/mistakes' as Route}>Xatolar ustida ishlash</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              <CircleX className="size-10 text-error" aria-hidden="true" />
              <h2 className="mt-3 text-xl font-extrabold">Toʻlov tasdiqlanmadi</h2>
              {payment.rejectReason ? (
                <p className="mt-1 font-semibold text-pretty">Sabab: {payment.rejectReason}</p>
              ) : null}
              <p className="mt-1 text-pretty text-muted-foreground">
                Xato deb hisoblasangiz,{' '}
                <a
                  href="https://t.me/policecoding"
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-primary-ink underline-offset-2 hover:underline"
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
          <dl className="rounded-card border border-border bg-card p-5">
            {details.map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-border py-2.5 first:pt-0 last:border-0 last:pb-0"
              >
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          <a
            href={`/api/payments/${payment.id}/receipt`}
            target="_blank"
            rel="noreferrer"
            className="group block self-start overflow-hidden rounded-card border border-border bg-card sm:w-40"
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

        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Crown className="size-4 text-pro-to" aria-hidden="true" />
          PRO reytingda ustunlik bermaydi: reyting hamma uchun bir xil hisoblanadi.
        </p>
      </div>
    </AppShell>
  );
}
