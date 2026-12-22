import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { AppShell } from '@/components/app-shell';
import { ClientMessages } from '@/components/client-messages';
import { ArrowRight, Check, Clock, Minus, Plus } from '@/components/icons';
import { PageHeader } from '@/components/paper/page-header';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { listPayments, mostChosenPlanMonths } from '@/lib/payments/service';
import { proSolutionExample } from '@/lib/practice/pro-example';
import { FREE_DAILY_QUESTION_LIMIT, type Locale } from '@/lib/shared/constants';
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
  PENDING: 'border-border-strong text-foreground',
  APPROVED: 'border-success bg-success text-success-foreground',
  REJECTED: 'border-error-ink text-error-ink',
};

async function CellValue({ value, pro }: { value: Cell; pro?: boolean }) {
  const t = await getTranslations('pro');
  if (value === true)
    return (
      <span className="inline-flex">
        <Check className={cn('size-5', pro ? 'text-foreground' : 'text-success')} />
        <span className="sr-only">{t('yes')}</span>
      </span>
    );
  if (value === false) return <Minus className="size-5 text-ink-soft" aria-label={t('no')} />;
  return <span className="font-semibold">{value}</span>;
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
      <PageHeader
        title={isPro ? t('titlePro') : t('miniApp.freeTitle')}
        description={
          isPro && proUntil
            ? t('miniApp.activeText', { date: formatDay(proUntil, locale) })
            : t('miniApp.freeText', { count: FREE_DAILY_QUESTION_LIMIT })
        }
      />
    </AppShell>
  );
}

export default async function ProPage() {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/pro');
  const isPro = isProActive(user);
  if (await isMiniApp()) return <MiniAppStatus isPro={isPro} proUntil={user.proUntil} />;
  const locale = (await getLocale()) as Locale;
  const [payments, mostChosen, example] = await Promise.all([
    listPayments(user.id, 5),
    mostChosenPlanMonths(),
    proSolutionExample(locale, isPro),
  ]);
  const pending = payments.find((payment) => payment.status === 'PENDING');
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
        <PageHeader
          title={isPro ? t('titlePro') : t('titleFree')}
          description={
            isPro && user.proUntil
              ? t('textPro', { date: formatDay(user.proUntil, locale) })
              : t('textFree')
          }
        />

        {pending ? (
          <Link
            href={`/pro/payments/${pending.id}`}
            className="group mt-8 flex items-center gap-4 rounded-sm border-2 border-border-strong p-4 transition-colors duration-100 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <Clock className="size-6 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{t('pending')}</span>
              <span className="block text-sm text-ink-soft">
                {tc('proMonths', { count: pending.months })}, {formatUzs(pending.amount, locale)}
              </span>
            </span>
            <ArrowRight className="size-5 transition-transform duration-150 group-hover:translate-x-1" />
          </Link>
        ) : null}

        <section
          className="mt-12 border-t-2 border-border-strong pt-4"
          aria-labelledby="plans-title"
        >
          <h2 id="plans-title" className="mb-4 title text-2xl">
            {t('choosePlan')}
          </h2>
          <ClientMessages namespaces={['pro']}>
            <PlanPicker
              isPro={isPro}
              pendingId={pending?.id ?? null}
              mostChosenMonths={mostChosen}
            />
          </ClientMessages>
        </section>

        {example ? (
          <section
            className="mt-12 border-t-2 border-border-strong pt-4"
            aria-labelledby="example-title"
          >
            <h2 id="example-title" className="title text-2xl">
              {t('example.title')}
            </h2>
            <p className="mt-1 text-ink-soft">{t('example.lead', { subject: example.subject })}</p>
            <p className="mt-4 text-lg font-semibold text-pretty">{example.question}</p>
            <ol className="mt-4 border-t border-border">
              {[example.firstStep, ...example.moreSteps].map((step, index) => (
                <li key={index} className="flex gap-4 border-b border-border py-3">
                  <span className="w-6 shrink-0 data text-ink-soft">{index + 1}</span>
                  <span className="text-pretty">{step}</span>
                </li>
              ))}
              {/* Locked steps: bars only. Their text never leaves the server without PRO. */}
              {Array.from({ length: example.hiddenSteps }, (_, index) => (
                <li
                  key={`locked-${index}`}
                  aria-hidden="true"
                  className="flex items-center gap-4 border-b border-border py-4"
                >
                  <span className="w-6 shrink-0 data text-ink-soft">{index + 2}</span>
                  <span
                    className="h-3 rounded-xs bg-ink-soft/40 blur-[3px]"
                    style={{ width: `${[78, 56, 68, 44][index % 4]}%` }}
                  />
                </li>
              ))}
            </ol>
            {example.hiddenSteps > 0 ? (
              <p className="mt-3 text-sm font-semibold">
                {t('example.locked', { count: example.hiddenSteps })}
              </p>
            ) : null}
          </section>
        ) : null}

        <section
          className="mt-12 border-t-2 border-border-strong pt-4"
          aria-labelledby="compare-title"
        >
          <h2 id="compare-title" className="title text-2xl">
            {t('compare')}
          </h2>
          <table className="mt-4 w-full">
            <thead>
              <tr className="border-b border-border-strong text-sm">
                <th scope="col" className="py-3 pr-4 text-left font-semibold text-ink-soft">
                  {t('feature')}
                </th>
                <th scope="col" className="w-24 px-2 py-3 text-left font-semibold sm:w-40">
                  {t('free')}
                </th>
                <th scope="col" className="w-24 px-2 py-3 text-left sm:w-40">
                  <span className="rounded-xs border-2 border-foreground bg-lime px-2 py-0.5 font-semibold text-forest">
                    PRO
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => (
                <tr key={row.feature} className="border-b border-border">
                  <th scope="row" className="py-3 pr-4 text-left font-normal">
                    {row.feature}
                  </th>
                  <td className="px-2 py-3 text-sm">
                    <CellValue value={row.free} />
                  </td>
                  <td className="px-2 py-3 text-sm">
                    <CellValue value={row.pro} pro />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {payments.length > 0 ? (
          <section
            className="mt-12 border-t-2 border-border-strong pt-4"
            aria-labelledby="payments-title"
          >
            <h2 id="payments-title" className="title text-2xl">
              {t('payments')}
            </h2>
            <ul className="mt-4 border-t border-border">
              {payments.map((payment) => (
                <li key={payment.id} className="border-b border-border">
                  <Link
                    href={`/pro/payments/${payment.id}`}
                    className="flex min-h-16 items-center gap-4 py-3 transition-colors duration-100 hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">
                        {tc('proMonths', { count: payment.months })},{' '}
                        {formatUzs(payment.amount, locale)}
                      </span>
                      <span className="block text-sm text-ink-soft">
                        {payment.submittedAt ? formatDateTime(payment.submittedAt, locale) : ''}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-xs border-2 px-2 py-0.5 text-sm font-semibold',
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

        <section className="mt-12 border-t-2 border-border-strong pt-4" aria-labelledby="faq-title">
          <h2 id="faq-title" className="title text-2xl">
            {t('questions')}
          </h2>
          <div className="mt-4 flex flex-col border-t border-border">
            {faq.map(([q, a]) => (
              <details key={q} className="group border-b border-border py-3 open:pb-4">
                <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-4 rounded-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid [&::-webkit-details-marker]:hidden">
                  {t(`faq.${q}`)}
                  <Plus className="size-5 shrink-0 transition-transform duration-150 group-open:rotate-45" />
                </summary>
                <p className="mt-2 max-w-prose text-pretty text-ink-soft">{t(`faq.${a}`)}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
