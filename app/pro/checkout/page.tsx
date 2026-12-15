import { ArrowLeft, CircleAlert } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { manualCardProvider } from '@/lib/payments/provider';
import { getPendingSubmitted } from '@/lib/payments/service';
import { DEFAULT_PRO_PLAN_ID, PRO_PLAN_IDS, type ProPlanId } from '@/lib/shared/constants';
import { formatDayUz } from '@/lib/shared/format';
import { CheckoutFlow } from './_components/checkout-flow';

export const metadata: Metadata = { title: 'PRO uchun toʻlov' };

function parsePlan(value: string | string[] | undefined): ProPlanId {
  return PRO_PLAN_IDS.find((id) => id === value) ?? DEFAULT_PRO_PLAN_ID;
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const plan = parsePlan((await searchParams).plan);
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/pro/checkout?plan=${plan}`)}` as Route);

  const pending = await getPendingSubmitted(user.id);
  if (pending) redirect(`/pro/payments/${pending.id}` as Route);

  const card = manualCardProvider.display();
  const isPro = isProActive(user);

  return (
    <AppShell>
      <div className="max-w-2xl">
        <Link
          href="/pro"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Tariflar
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">PRO uchun toʻlov</h1>
        <p className="mt-1 text-base text-pretty text-muted-foreground">
          {isPro && user.proUntil
            ? `Hozirgi obuna ${formatDayUz(user.proUntil)}gacha. Yangi muddat unga qoʻshiladi.`
            : 'Kartaga oʻtkazma qiling va chek rasmini yuboring. Administrator tekshirgach, PRO yoqiladi.'}
        </p>

        {card ? (
          <CheckoutFlow card={card} initialPlan={plan} />
        ) : (
          <EmptyState
            className="mt-8 rounded-card border border-border bg-card"
            art={<CircleAlert className="size-9 text-warning" />}
            title="Toʻlov vaqtincha mavjud emas"
            description="Toʻlov kartasi hali sozlanmagan. Birozdan soʻng qayta urinib koʻring yoki @policecoding ga yozing."
            action={
              <Button asChild variant="outline">
                <Link href="/pro">Tariflarga qaytish</Link>
              </Button>
            }
          />
        )}
      </div>
    </AppShell>
  );
}
