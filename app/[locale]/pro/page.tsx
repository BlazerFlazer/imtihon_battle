import { ChevronRight, Clock, Crown, Minus } from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { TiltCard } from '@/components/motion/tilt-card';
import { AppShell } from '@/components/app-shell';
import { ClientMessages } from '@/components/client-messages';
import { InkCheck } from '@/components/ink/marks';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { listPayments } from '@/lib/payments/service';
import { FREE_DAILY_QUESTION_LIMIT } from '@/lib/shared/constants';
import { formatDateTime, formatDay, formatUzs } from '@/lib/shared/format';
import type { PaymentStatus } from '@/lib/shared/payments';
import { isMiniApp } from '@/lib/tma/surface';
import { cn } from '@/lib/utils';
import { PlanPicker } from './_components/plan-picker';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pro');
  return { title: t('metaTitle') };
}

type Cell = boolean | string;

const faq = [
  ['q1', 'a1'],
  ['q2', 'a2'],
  ['q3', 'a3'],
] as const;

const statusClass: Record<PaymentStatus, string> = {
  PENDING: 'border-warning-ink/70 text-warning-ink',
  APPROVED: 'border-success-ink/70 text-success-ink',
  REJECTED: 'border-error-ink/70 text-error-ink',
};

async function CellValue({ value, pro }: { value: Cell; pro?: boolean }) {
  const t = await getTranslations('pro');
  if (value === true)
    return (
      <span className="inline-flex">
        <InkCheck
          animate={false}
          className={pro ? 'size-6 text-primary-ink' : 'size-6 text-success-ink'}
        />
        <span className="sr-only">{t('yes')}</span>
      </span>
    );
  if (value === false)
    return <Minus className="mx-auto size-5 text-ink-soft" aria-label={t('no')} />;
  return <span className="font-bold">{value}</span>;
}

/**
 * Inside Telegram only the status is shown: Telegram allows paid digital goods in Mini Apps for
 * Stars alone, so plans, prices and payments live on the website.
 */
async function MiniAppStatus({ isPro, proUntil }: { isPro: boolean; proUntil: Date | null }) {
  const locale = await getLocale();
  const t = await getTranslations('pro');
  return (
    <AppShell>
      <section className="max-w-3xl overflow-hidden rounded-card border-2 border-edge bg-gradient-pro p-3 shadow-(--elev-sticker)">
        <div className="relative rounded-[6px] border border-white/60 bg-fluted p-5 text-pro-foreground sm:p-7">
          <Crown className="absolute top-5 right-5 size-7" aria-hidden="true" />
          <h1 className="pr-10 font-display text-[1.75rem] leading-[1.15] text-balance">
            {isPro ? t('titlePro') : t('miniApp.freeTitle')}
          </h1>
          <p className="mt-3 text-base font-semibold text-pretty">
            {isPro && proUntil
              ? t('miniApp.activeText', { date: formatDay(proUntil, locale) })
              : t('miniApp.freeText', { count: FREE_DAILY_QUESTION_LIMIT })}
          </p>
        </div>
      </section>
    </AppShell>
  );
}

export default async function ProPage() {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/pro');
  const isPro = isProActive(user);
  if (await isMiniApp()) return <MiniAppStatus isPro={isPro} proUntil={user.proUntil} />;
  const payments = await listPayments(user.id, 5);
  const pending = payments.find((payment) => payment.status === 'PENDING');
  const locale = await getLocale();
  const t = await getTranslations('pro');
  const tc = await getTranslations('common');
  const comparison: { feature: string; free: Cell; pro: Cell }[] = [
    {
      feature: t('features.daily'),
      free: t('features.dailyFree', { count: FREE_DAILY_QUESTION_LIMIT }),
      pro: t('features.unlimited'),
    },
    { feature: t('features.topics'), free: t('features.topicsFree'), pro: t('features.topicsPro') },
    { feature: t('features.short'), free: true, pro: true },
    { feature: t('features.steps'), free: false, pro: true },
    { feature: t('features.mistakes'), free: false, pro: true },
    { feature: t('features.battles'), free: true, pro: true },
    { feature: t('features.badge'), free: false, pro: true },
  ];

  return (
    <AppShell>
      <div className="max-w-3xl">
        {/* The holographic PRO sheet: iridescent grain under a pane of fluted glass. */}
        <TiltCard>
          <section className="edge-glow relative overflow-hidden rounded-card border-2 border-edge bg-gradient-pro p-3 shadow-(--elev-sticker)">
            <div className="relative rounded-[6px] border border-white/60 bg-fluted p-5 text-pro-foreground sm:p-7">
              <span
                aria-hidden="true"
                className="absolute top-4 right-4 grid size-14 rotate-12 place-items-center rounded-full border-2 border-[#1c2340] bg-white/40 sm:size-16"
              >
                <Crown className="size-7 sm:size-8" />
              </span>
              <h1 className="max-w-[15ch] pr-14 font-display text-[1.75rem] leading-[1.15] text-balance sm:max-w-none sm:text-[2.25rem]">
                {isPro ? t('titlePro') : t('titleFree')}
              </h1>
              <p className="mt-3 max-w-lg text-base font-semibold text-pretty">
                {isPro && user.proUntil
                  ? t('textPro', { date: formatDay(user.proUntil, locale) })
                  : t('textFree')}
              </p>
            </div>
          </section>
        </TiltCard>

        {pending ? (
          <Link
            href={`/pro/payments/${pending.id}`}
            className="mt-5 flex items-center gap-3 rounded-card border-2 border-edge bg-warning-soft p-4 shadow-(--elev-sticker) transition-[translate,box-shadow] hover:-translate-y-0.5 hover:shadow-[4px_6px_0_var(--edge)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <Clock className="size-6 shrink-0 text-warning-ink" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{t('pending')}</span>
              <span className="block text-sm text-ink-soft">
                {tc('proMonths', { count: pending.months })} · {formatUzs(pending.amount, locale)}
              </span>
            </span>
            <ChevronRight className="size-5 text-ink-soft" aria-hidden="true" />
          </Link>
        ) : null}

        <section className="mt-8" aria-labelledby="plans-title">
          <h2 id="plans-title" className="mb-6 text-lg">
            {t('choosePlan')}
          </h2>
          <ClientMessages namespaces={['pro']}>
            <PlanPicker isPro={isPro} pendingId={pending?.id ?? null} />
          </ClientMessages>
        </section>

        <section className="mt-10" aria-labelledby="compare-title">
          <h2 id="compare-title" className="text-lg">
            {t('compare')}
          </h2>
          <div className="mt-4 overflow-hidden rounded-card border-2 border-border-strong bg-card shadow-(--elev-sticker)">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-border-strong bg-paper-2">
                  <th scope="col" className="px-4 py-3 text-left font-bold">
                    {t('feature')}
                  </th>
                  <th scope="col" className="w-24 px-2 py-3 text-center font-bold sm:w-32">
                    {t('free')}
                  </th>
                  <th scope="col" className="w-24 px-2 py-3 text-center sm:w-32">
                    <span className="inline-block -rotate-2 rounded-[4px] border-2 border-edge fill-grain px-2 py-0.5 font-extrabold text-pro-foreground [--fill:var(--iridescent)]">
                      PRO
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr
                    key={row.feature}
                    className="border-b border-dashed border-border last:border-0"
                  >
                    <th scope="row" className="px-4 py-3 text-left font-semibold">
                      {row.feature}
                    </th>
                    <td className="px-2 py-3 text-center">
                      <CellValue value={row.free} />
                    </td>
                    <td className="px-2 py-3 text-center">
                      <CellValue value={row.pro} pro />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {payments.length > 0 ? (
          <section className="mt-10" aria-labelledby="payments-title">
            <h2 id="payments-title" className="text-lg">
              {t('payments')}
            </h2>
            <ul className="mt-4 overflow-hidden rounded-card border border-border bg-card shadow-md">
              {payments.map((payment) => (
                <li key={payment.id} className="border-b border-dashed border-border last:border-0">
                  <Link
                    href={`/pro/payments/${payment.id}`}
                    className="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-marker/25 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring focus-visible:outline-solid"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">
                        {tc('proMonths', { count: payment.months })} ·{' '}
                        {formatUzs(payment.amount, locale)}
                      </span>
                      <span className="block text-sm text-ink-soft">
                        {payment.submittedAt ? formatDateTime(payment.submittedAt, locale) : ''}
                      </span>
                    </span>
                    <span
                      className={cn(
                        // A rubber stamp on the receipt.
                        'shrink-0 -rotate-3 rounded-[4px] border-2 px-2 py-0.5 text-xs font-extrabold',
                        statusClass[payment.status],
                      )}
                    >
                      {tc(`paymentStatus.${payment.status}`)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="mt-10" aria-labelledby="faq-title">
          <h2 id="faq-title" className="text-lg">
            {t('questions')}
          </h2>
          <div className="mt-4 flex flex-col rounded-card border border-border bg-card shadow-md">
            {faq.map(([q, a]) => (
              <details
                key={q}
                className="group border-b border-dashed border-border px-4 py-3 last:border-b-0 open:pb-4"
              >
                <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 font-bold [&::-webkit-details-marker]:hidden">
                  {t(`faq.${q}`)}
                  <span
                    aria-hidden="true"
                    className="font-hand text-2xl leading-none text-primary-ink transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-pretty text-ink-soft">{t(`faq.${a}`)}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
