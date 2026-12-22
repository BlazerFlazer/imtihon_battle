import { PRO_DAYS_PER_MONTH, PRO_PLANS, type ProPlan, type ProPlanId } from './constants';

export function getProPlan(id: ProPlanId): ProPlan {
  const plan = PRO_PLANS.find((candidate) => candidate.id === id);
  if (!plan) throw new Error(`Unknown PRO plan: ${id}`);
  return plan;
}

export function monthlyPriceUzs(plan: ProPlan): number {
  return Math.round(plan.priceUzs / plan.months);
}

/** What the same months cost bought one month at a time: the honest anchor. */
export function monthByMonthUzs(plan: { months: number }): number {
  return PRO_PLANS[0].priceUzs * plan.months;
}

/** Sums saved against paying month by month (0 for the one-month plan). */
export function savedUzs(plan: ProPlan): number {
  return Math.max(0, monthByMonthUzs(plan) - plan.priceUzs);
}

/**
 * A plan's own price per PRO day it gives, rounded to 10 so'm ("~500 so'm a day"). Each plan is
 * worked out from its own price: the yearly figure is never put on the monthly plan.
 */
export function perDayUzs(plan: ProPlan): number {
  return Math.round(plan.priceUzs / proDurationDays(plan) / 10) * 10;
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
