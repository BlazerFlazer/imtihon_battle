import { PRO_DAYS_PER_MONTH, PRO_PLANS, type ProPlan, type ProPlanId } from './constants';

export function getProPlan(id: ProPlanId): ProPlan {
  const plan = PRO_PLANS.find((candidate) => candidate.id === id);
  if (!plan) throw new Error(`Unknown PRO plan: ${id}`);
  return plan;
}

export function monthlyPriceUzs(plan: ProPlan): number {
  return Math.round(plan.priceUzs / plan.months);
}

/** Percent saved per month compared with the shortest plan. */
export function savingsPercent(plan: ProPlan): number {
  const base = PRO_PLANS[0];
  const baseMonthly = monthlyPriceUzs(base);
  return Math.round((1 - monthlyPriceUzs(plan) / baseMonthly) * 100);
}

export function proDurationDays(plan: { months: number }): number {
  return plan.months * PRO_DAYS_PER_MONTH;
}

/**
 * Extends PRO from whichever is later: now or the current expiry,
 * so paying early never loses days.
 */
export function extendProUntil(
  current: Date | null,
  plan: { months: number },
  now = new Date(),
): Date {
  const start = current && current > now ? current : now;
  return new Date(start.getTime() + proDurationDays(plan) * 24 * 60 * 60 * 1000);
}
