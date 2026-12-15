'use client';

import { Check } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DEFAULT_PRO_PLAN_ID, PRO_PLANS, type ProPlanId } from '@/lib/shared/constants';
import { formatUzs } from '@/lib/shared/format';
import { monthlyPriceUzs, savingsPercent } from '@/lib/shared/pricing';
import { cn } from '@/lib/utils';

const planNames: Record<ProPlanId, string> = {
  pro_1m: '1 oy',
  pro_3m: '3 oy',
  pro_12m: '12 oy',
};

export function PlanPicker({ isPro, pendingId }: { isPro: boolean; pendingId: string | null }) {
  const [selected, setSelected] = useState<ProPlanId>(DEFAULT_PRO_PLAN_ID);

  return (
    <div>
      <fieldset>
        <legend className="sr-only">Tarifni tanlang</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {PRO_PLANS.map((plan) => {
            const active = plan.id === selected;
            const savings = savingsPercent(plan);
            return (
              <label
                key={plan.id}
                className={cn(
                  'relative flex cursor-pointer flex-col gap-1 rounded-card border-2 bg-card p-5 transition-[border-color,box-shadow]',
                  active
                    ? 'border-pro-to shadow-(--elev-pro)'
                    : 'border-border hover:border-pro-to/50',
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
                  <span className="absolute -top-3 left-4 rounded-full bg-gradient-pro px-2.5 py-0.5 text-xs font-extrabold text-pro-foreground">
                    Ommabop
                  </span>
                ) : null}
                <span className="flex items-center justify-between">
                  <span className="text-lg font-extrabold">{planNames[plan.id]}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid size-6 place-items-center rounded-full border-2',
                      active ? 'border-pro-to bg-pro-to text-white' : 'border-border',
                    )}
                  >
                    {active ? <Check className="size-3.5" strokeWidth={3} /> : null}
                  </span>
                </span>
                <span className="text-2xl font-extrabold whitespace-nowrap tabular-nums sm:text-xl lg:text-2xl">
                  {formatUzs(plan.priceUzs)}
                </span>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {formatUzs(monthlyPriceUzs(plan))} / oy
                </span>
                {savings > 0 ? (
                  <span className="mt-1 self-start rounded-full bg-success-soft px-2 py-0.5 text-xs font-bold text-success-ink">
                    {savings}% tejaysiz
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>
      </fieldset>
      <Button asChild variant="pro" size="xl" fullWidth className="mt-5">
        {pendingId ? (
          <Link href={`/pro/payments/${pendingId}` as Route}>Toʻlov holatini koʻrish</Link>
        ) : (
          <Link href={`/pro/checkout?plan=${selected}` as Route}>
            {isPro ? 'PRO muddatini uzaytirish' : 'PRO olish'}
          </Link>
        )}
      </Button>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        Toʻlov Uzcard yoki Humo kartasiga oʻtkazma orqali. Muddat toʻlov tasdiqlangan kundan
        hisoblanadi{isPro ? ' va joriy muddatga qoʻshiladi' : ''}.
      </p>
    </div>
  );
}
