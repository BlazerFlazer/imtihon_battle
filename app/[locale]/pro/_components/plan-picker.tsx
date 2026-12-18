'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useState } from 'react';
import { CheckDraw } from '@/components/motion/check-draw';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Button } from '@/components/ui/button';
import { DEFAULT_PRO_PLAN_ID, PRO_PLANS, type ProPlanId } from '@/lib/shared/constants';
import { currencyLabel, formatUzs } from '@/lib/shared/format';
import { monthlyPriceUzs, savingsPercent } from '@/lib/shared/pricing';
import { cn } from '@/lib/utils';

export function PlanPicker({ isPro, pendingId }: { isPro: boolean; pendingId: string | null }) {
  const [selected, setSelected] = useState<ProPlanId>(DEFAULT_PRO_PLAN_ID);
  const selectedPlan = PRO_PLANS.find((plan) => plan.id === selected) ?? PRO_PLANS[0];
  const t = useTranslations('pro');
  const tc = useTranslations('common');
  const locale = useLocale();

  return (
    <div>
      <fieldset>
        <legend className="sr-only">{t('choosePlan')}</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {PRO_PLANS.map((plan) => {
            const active = plan.id === selected;
            const savings = savingsPercent(plan);
            return (
              <label
                key={plan.id}
                className={cn(
                  // Plans as tickets: the chosen one is lifted off the page with a hard shadow.
                  'relative flex cursor-pointer flex-col gap-1 rounded-card border-2 bg-card p-5 transition-[border-color,box-shadow,translate] duration-150',
                  active
                    ? '-translate-y-1 border-edge shadow-[4px_6px_0_var(--edge)]'
                    : 'border-dashed border-border-strong/40 hover:border-solid hover:border-edge',
                  'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid',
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
                {plan.id === DEFAULT_PRO_PLAN_ID ? (
                  <span className="absolute -top-3.5 left-4 -rotate-3 rounded-[3px] border-[1.5px] border-edge bg-marker px-2 py-0.5 text-xs font-extrabold text-[#1c2340]">
                    {t('picker.popular')}
                  </span>
                ) : null}
                <span className="flex items-center justify-between">
                  <span className="font-display text-lg">
                    {tc('monthsN', { count: plan.months })}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid size-6 place-items-center rounded-full border-2',
                      active ? 'border-edge bg-pen text-white' : 'border-border-strong/50',
                    )}
                  >
                    {active ? <CheckDraw size="sm" circle={false} className="size-4" /> : null}
                  </span>
                </span>
                <span className="font-display text-2xl whitespace-nowrap text-primary-ink tabular-nums sm:text-xl lg:text-2xl">
                  {formatUzs(plan.priceUzs, locale)}
                </span>
                <span className="text-sm text-ink-soft tabular-nums">
                  {t('picker.perMonth', { price: formatUzs(monthlyPriceUzs(plan), locale) })}
                </span>
                {savings > 0 ? (
                  <span className="mt-1 self-start font-hand text-xl leading-none text-success-ink">
                    {t('picker.save', { percent: savings })}
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>
      </fieldset>
      <Button asChild variant="pro" size="xl" fullWidth className="mt-5">
        {pendingId ? (
          <Link href={`/pro/payments/${pendingId}`}>{t('picker.status')}</Link>
        ) : (
          <Link href={`/pro/checkout?plan=${selected}`}>
            {isPro ? t('picker.extend') : t('picker.get')}
            {/* The total rolls to the newly picked plan's price. */}
            <span aria-hidden="true" className="opacity-80">
              ·
            </span>
            <AnimatedNumber
              value={selectedPlan.priceUzs}
              suffix={` ${currencyLabel[locale]}`}
              fromZero={false}
              className="tabular-nums"
            />
          </Link>
        )}
      </Button>
      <p className="mt-3 text-center text-sm text-ink-soft">
        {isPro ? t('picker.noteExtend') : t('picker.note')}
      </p>
    </div>
  );
}
