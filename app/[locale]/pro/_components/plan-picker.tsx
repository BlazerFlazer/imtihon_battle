'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useState } from 'react';
import { Check } from '@/components/icons';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Button } from '@/components/ui/button';
import { PRO_PLANS, type ProPlanId } from '@/lib/shared/constants';
import { currencyLabel, formatUzs } from '@/lib/shared/format';
import { monthByMonthUzs, monthlyPriceUzs, perDayUzs, savedUzs } from '@/lib/shared/pricing';
import { cn } from '@/lib/utils';

export function PlanPicker({
  isPro,
  pendingId,
  mostChosenMonths,
}: {
  isPro: boolean;
  pendingId: string | null;
  /** From approved payments; null when there is no honest answer yet. */
  mostChosenMonths: number | null;
}) {
  // Nothing paid is picked for the player: they choose.
  const [selected, setSelected] = useState<ProPlanId | null>(null);
  const selectedPlan = PRO_PLANS.find((plan) => plan.id === selected) ?? null;
  const t = useTranslations('pro');
  const tc = useTranslations('common');
  const locale = useLocale();

  return (
    <div>
      <fieldset>
        <legend className="sr-only">{t('choosePlan')}</legend>
        {/* Durations of the same plan, as rows to pick from: not a row of tier cards. */}
        <div className="flex flex-col border-t border-border">
          {PRO_PLANS.map((plan) => {
            const active = plan.id === selected;
            const saved = savedUzs(plan);
            return (
              <label
                key={plan.id}
                className={cn(
                  'grid cursor-pointer grid-cols-[1.5rem_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 border-b border-border px-2 py-4 transition-colors duration-100 sm:gap-x-4',
                  active ? 'bg-surface-2' : 'hover:bg-surface-2',
                  'has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid',
                )}
              >
                <input
                  type="radio"
                  name="pro-plan"
                  value={plan.id}
                  checked={active}
                  onChange={() => setSelected(plan.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-1 grid size-6 place-items-center rounded-full border-2',
                    active ? 'border-foreground bg-foreground text-background' : 'border-input',
                  )}
                >
                  {active ? <Check className="size-4" /> : null}
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className="title text-xl sm:text-2xl">
                      {tc('monthsN', { count: plan.months })}
                    </span>
                    {plan.months === mostChosenMonths ? (
                      <span className="text-sm font-semibold">{t('picker.mostChosen')}</span>
                    ) : null}
                  </span>
                  <span className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-ink-soft">
                    {plan.months > 1 ? (
                      <span className="data">
                        {t('picker.perMonth', { price: formatUzs(monthlyPriceUzs(plan), locale) })}
                      </span>
                    ) : null}
                    <span className="data">
                      {t('picker.perDay', { price: formatUzs(perDayUzs(plan), locale) })}
                    </span>
                  </span>
                  {saved > 0 ? (
                    <span className="mt-1 block text-sm">
                      {t('picker.anchor', {
                        months: plan.months,
                        full: formatUzs(monthByMonthUzs(plan), locale),
                      })}{' '}
                      <span className="font-semibold text-success">
                        {t('picker.saved', { amount: formatUzs(saved, locale) })}
                      </span>
                    </span>
                  ) : null}
                </span>
                <span className="data text-base font-semibold whitespace-nowrap sm:text-xl">
                  {formatUzs(plan.priceUzs, locale)}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {pendingId ? (
        <Button asChild size="xl" className="mt-6 w-full sm:w-auto">
          <Link href={`/pro/payments/${pendingId}`}>{t('picker.status')}</Link>
        </Button>
      ) : selectedPlan ? (
        <Button asChild size="xl" magnetic className="mt-6 w-full sm:w-auto">
          <Link href={`/pro/checkout?plan=${selectedPlan.id}`}>
            {isPro ? t('picker.extend') : t('picker.get')}
            {/* The total rolls to the newly picked plan's price. */}
            <AnimatedNumber
              value={selectedPlan.priceUzs}
              suffix={` ${currencyLabel[locale]}`}
              fromZero={false}
              className="ml-2 font-mono tabular-nums"
            />
          </Link>
        </Button>
      ) : (
        <Button size="xl" className="mt-6 w-full sm:w-auto" disabled>
          {t('picker.choose')}
        </Button>
      )}
      <p className="mt-3 text-sm text-ink-soft">
        {isPro ? t('picker.noteExtend') : t('picker.note')}
      </p>
    </div>
  );
}
