import { Check, ChevronRight, Clock, Crown, Minus } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { listPayments } from '@/lib/payments/service';
import { FREE_DAILY_QUESTION_LIMIT } from '@/lib/shared/constants';
import { formatDateTimeUz, formatDayUz, formatUzs } from '@/lib/shared/format';
import type { PaymentStatus } from '@/lib/shared/payments';
import { cn } from '@/lib/utils';
import { PlanPicker } from './_components/plan-picker';

export const metadata: Metadata = { title: 'PRO obuna' };

type Cell = boolean | string;
const comparison: { feature: string; free: Cell; pro: Cell }[] = [
  { feature: 'Kunlik savollar', free: `${FREE_DAILY_QUESTION_LIMIT} ta`, pro: 'Cheksiz' },
  { feature: 'Mavzular', free: 'Asosiy', pro: 'Barchasi' },
  { feature: 'Qisqa izoh', free: true, pro: true },
  { feature: 'Bosqichma-bosqich yechim', free: false, pro: true },
  { feature: 'Xatolar ustida ishlash', free: false, pro: true },
  { feature: 'Jonli battlelar', free: true, pro: true },
  { feature: 'Profil va reytingda PRO nishoni', free: false, pro: true },
];

const faq = [
  {
    q: 'PRO reytingda ustunlik beradimi?',
    a: 'Yoʻq. Reytingni sotib olib boʻlmaydi: tekin va PRO foydalanuvchilar uchun reyting XP bir xil qoida bilan hisoblanadi.',
  },
  {
    q: 'Toʻlov qanday amalga oshiriladi?',
    a: 'Tanlangan summani koʻrsatilgan kartaga oʻtkazasiz va chek rasmini yuklaysiz. Administrator tekshirgach, PRO darhol yoqiladi va bot orqali xabar keladi.',
  },
  {
    q: 'PRO tugasa nima boʻladi?',
    a: 'Hisobingiz tekin rejaga qaytadi: natijalar, XP va nishonlar saqlanib qoladi.',
  },
] as const;

const statusLabel: Record<PaymentStatus, { text: string; className: string }> = {
  PENDING: { text: 'Tekshirilmoqda', className: 'bg-warning-soft text-warning-ink' },
  APPROVED: { text: 'Tasdiqlandi', className: 'bg-success-soft text-success-ink' },
  REJECTED: { text: 'Rad etildi', className: 'bg-error-soft text-error-ink' },
};

function CellValue({ value, pro }: { value: Cell; pro?: boolean }) {
  if (value === true)
    return (
      <Check
        className={pro ? 'mx-auto size-5 text-pro-to' : 'mx-auto size-5 text-success'}
        aria-label="Bor"
      />
    );
  if (value === false)
    return <Minus className="mx-auto size-5 text-muted-foreground" aria-label="Yoʻq" />;
  return <span className="font-bold">{value}</span>;
}

export default async function ProPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/pro' as Route);
  const isPro = isProActive(user);
  const payments = await listPayments(user.id, 5);
  const pending = payments.find((payment) => payment.status === 'PENDING');

  return (
    <AppShell>
      <div className="max-w-3xl">
        <section className="relative overflow-hidden rounded-card bg-gradient-pro p-6 text-pro-foreground sm:p-8">
          <Crown className="absolute -top-4 -right-4 size-36 opacity-15" aria-hidden="true" />
          <h1 className="text-2xl font-extrabold text-balance sm:text-3xl">
            {isPro ? 'Siz PRO obunachisiz' : 'PRO bilan cheklovsiz tayyorlaning'}
          </h1>
          <p className="mt-2 max-w-lg text-base font-semibold text-pretty">
            {isPro && user.proUntil
              ? `Obuna ${formatDayUz(user.proUntil)}gacha faol. Muddatni oldindan uzaytirsangiz, kunlar yoʻqolmaydi.`
              : 'Cheksiz savollar, har bir savolga bosqichma-bosqich yechim va zaif mavzulardan tuzilgan shaxsiy testlar.'}
          </p>
        </section>

        {pending ? (
          <Link
            href={`/pro/payments/${pending.id}` as Route}
            className="mt-4 flex items-center gap-3 rounded-card border-2 border-warning/40 bg-warning-soft/50 p-4 transition-colors hover:bg-warning-soft"
          >
            <Clock className="size-6 shrink-0 text-warning" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block font-extrabold">Toʻlovingiz tekshirilmoqda</span>
              <span className="block text-sm text-muted-foreground">
                PRO {pending.months} oy · {formatUzs(pending.amount)}
              </span>
            </span>
            <ChevronRight className="size-5 text-muted-foreground" aria-hidden="true" />
          </Link>
        ) : null}

        <section className="mt-8" aria-labelledby="plans-title">
          <h2 id="plans-title" className="mb-5 text-lg font-extrabold">
            Tarifni tanlang
          </h2>
          <PlanPicker isPro={isPro} pendingId={pending?.id ?? null} />
        </section>

        <section className="mt-10" aria-labelledby="compare-title">
          <h2 id="compare-title" className="text-lg font-extrabold">
            Tekin va PRO
          </h2>
          <div className="mt-4 overflow-hidden rounded-card border border-border bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th scope="col" className="px-4 py-3 text-left font-bold">
                    Imkoniyat
                  </th>
                  <th scope="col" className="w-24 px-2 py-3 text-center font-bold sm:w-32">
                    Tekin
                  </th>
                  <th scope="col" className="w-24 px-2 py-3 text-center font-extrabold sm:w-32">
                    PRO
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.feature} className="border-b border-border last:border-0">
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
            <h2 id="payments-title" className="text-lg font-extrabold">
              Toʻlovlar
            </h2>
            <ul className="mt-4 overflow-hidden rounded-card border border-border bg-card">
              {payments.map((payment) => (
                <li key={payment.id} className="border-b border-border last:border-0">
                  <Link
                    href={`/pro/payments/${payment.id}` as Route}
                    className="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">
                        PRO {payment.months} oy · {formatUzs(payment.amount)}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        {payment.submittedAt ? formatDateTimeUz(payment.submittedAt) : ''}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-xs font-bold',
                        statusLabel[payment.status].className,
                      )}
                    >
                      {statusLabel[payment.status].text}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="mt-10" aria-labelledby="faq-title">
          <h2 id="faq-title" className="text-lg font-extrabold">
            Savollar
          </h2>
          <div className="mt-4 flex flex-col gap-2">
            {faq.map((item) => (
              <details
                key={item.q}
                className="group rounded-card border border-border bg-card px-4 py-3 open:pb-4"
              >
                <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 font-bold [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="text-xl leading-none text-muted-foreground transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
