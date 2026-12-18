import { ArrowLeft, CircleAlert } from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { ClientMessages } from '@/components/client-messages';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { getCurrentUser } from '@/lib/auth/session';
import { isMiniApp } from '@/lib/tma/surface';
import { isProActive } from '@/lib/auth/users';
import { manualCardProvider } from '@/lib/payments/provider';
import { getPendingSubmitted } from '@/lib/payments/service';
import { DEFAULT_PRO_PLAN_ID, PRO_PLAN_IDS, type ProPlanId } from '@/lib/shared/constants';
import { formatDay } from '@/lib/shared/format';
import { CheckoutFlow } from './_components/checkout-flow';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('pro.checkout');
  return { title: t('metaTitle'), robots: { index: false } };
}

function parsePlan(value: string | string[] | undefined): ProPlanId {
  return PRO_PLAN_IDS.find((id) => id === value) ?? DEFAULT_PRO_PLAN_ID;
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const plan = parsePlan((await searchParams).plan);
  // Payments happen on the website only; inside Telegram the PRO page shows the status.
  if (await isMiniApp()) return redirectTo('/pro');
  const user = await getCurrentUser();
  if (!user) return redirectTo(`/login?next=${encodeURIComponent(`/pro/checkout?plan=${plan}`)}`);

  const pending = await getPendingSubmitted(user.id);
  if (pending) return redirectTo(`/pro/payments/${pending.id}`);

  const card = manualCardProvider.display();
  const isPro = isProActive(user);
  const locale = await getLocale();
  const t = await getTranslations('pro.checkout');

  return (
    <AppShell>
      <div className="max-w-2xl">
        <Link
          href="/pro"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-field pr-2 text-sm font-bold text-ink-soft hover:text-foreground focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('plans')}
        </Link>
        <h1 className="mt-2 font-display text-[1.75rem] leading-[1.15] sm:text-[2.25rem]">
          {t('metaTitle')}
        </h1>
        <p className="mt-2 text-base text-pretty text-ink-soft">
          {isPro && user.proUntil
            ? t('extendText', { date: formatDay(user.proUntil, locale) })
            : t('text')}
        </p>

        {card ? (
          <ClientMessages namespaces={['pro']}>
            <CheckoutFlow card={card} initialPlan={plan} />
          </ClientMessages>
        ) : (
          <EmptyState
            className="mt-8 rounded-card border border-border bg-card"
            art={<CircleAlert className="size-9 text-warning-ink" />}
            title={t('unavailableTitle')}
            description={t('unavailableText')}
            action={
              <Button asChild variant="secondary">
                <Link href="/pro">{t('back')}</Link>
              </Button>
            }
          />
        )}
      </div>
    </AppShell>
  );
}
