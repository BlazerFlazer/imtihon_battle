import { ChevronRight, Clock, Crown, Minus } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { InkCheck } from '@/components/ink/marks';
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
  PENDING: { text: 'Tekshirilmoqda', className: 'border-warning-ink/70 text-warning-ink' },
  APPROVED: { text: 'Tasdiqlandi', className: 'border-success-ink/70 text-success-ink' },
  REJECTED: { text: 'Rad etildi', className: 'border-error-ink/70 text-error-ink' },
};

function CellValue({ value, pro }: { value: Cell; pro?: boolean }) {
  if (value === true)
    return (
      <span className="inline-flex">
        <InkCheck
          animate={false}
          className={pro ? 'size-6 text-primary-ink' : 'size-6 text-success-ink'}
        />
        <span className="sr-only">Bor</span>
      </span>
    );
  if (value === false) return <Minus className="mx-auto size-5 text-ink-soft" aria-label="Yoʻq" />;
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
        {/* The holographic PRO sheet: iridescent grain under a pane of fluted glass. */}
        <section className="relative overflow-hidden rounded-card border-2 border-edge bg-gradient-pro p-3 shadow-(--elev-sticker)">
          <div className="relative rounded-[6px] border border-white/60 bg-fluted p-5 text-pro-foreground sm:p-7">
            <span
              aria-hidden="true"
              className="absolute top-4 right-4 grid size-14 rotate-12 place-items-center rounded-full border-2 border-[#1c2340] bg-white/40 sm:size-16"
            >
              <Crown className="size-7 sm:size-8" />
            </span>
            <h1 className="max-w-[15ch] pr-14 font-display text-[1.75rem] leading-[1.15] text-balance sm:max-w-none sm:text-[2.25rem]">
              {isPro ? 'Siz PRO obunachisiz' : 'PRO bilan cheklovsiz tayyorlaning'}
            </h1>
            <p className="mt-3 max-w-lg text-base font-semibold text-pretty">
              {isPro && user.proUntil
                ? `Obuna ${formatDayUz(user.proUntil)}gacha faol. Muddatni oldindan uzaytirsangiz, kunlar yoʻqolmaydi.`
                : 'Cheksiz savollar, har bir savolga bosqichma-bosqich yechim va zaif mavzulardan tuzilgan shaxsiy testlar.'}
            </p>
          </div>
        </section>

        {pending ? (
          <Link
            href={`/pro/payments/${pending.id}` as Route}
            className="mt-5 flex items-center gap-3 rounded-card border-2 border-edge bg-warning-soft p-4 shadow-(--elev-sticker) transition-[translate,box-shadow] hover:-translate-y-0.5 hover:shadow-[4px_6px_0_var(--edge)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <Clock className="size-6 shrink-0 text-warning-ink" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block font-bold">Toʻlovingiz tekshirilmoqda</span>
              <span className="block text-sm text-ink-soft">
                PRO {pending.months} oy · {formatUzs(pending.amount)}
              </span>
            </span>
            <ChevronRight className="size-5 text-ink-soft" aria-hidden="true" />
          </Link>
        ) : null}

        <section className="mt-8" aria-labelledby="plans-title">
          <h2 id="plans-title" className="mb-6 text-lg">
            Tarifni tanlang
          </h2>
          <PlanPicker isPro={isPro} pendingId={pending?.id ?? null} />
        </section>

        <section className="mt-10" aria-labelledby="compare-title">
          <h2 id="compare-title" className="text-lg">
            Tekin va PRO
          </h2>
          <div className="mt-4 overflow-hidden rounded-card border-2 border-border-strong bg-card shadow-(--elev-sticker)">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-border-strong bg-paper-2">
                  <th scope="col" className="px-4 py-3 text-left font-bold">
                    Imkoniyat
                  </th>
                  <th scope="col" className="w-24 px-2 py-3 text-center font-bold sm:w-32">
                    Tekin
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
              Toʻlovlar
            </h2>
            <ul className="mt-4 overflow-hidden rounded-card border border-border bg-card shadow-md">
              {payments.map((payment) => (
                <li key={payment.id} className="border-b border-dashed border-border last:border-0">
                  <Link
                    href={`/pro/payments/${payment.id}` as Route}
                    className="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-marker/25 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring focus-visible:outline-solid"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">
                        PRO {payment.months} oy · {formatUzs(payment.amount)}
                      </span>
                      <span className="block text-sm text-ink-soft">
                        {payment.submittedAt ? formatDateTimeUz(payment.submittedAt) : ''}
                      </span>
                    </span>
                    <span
                      className={cn(
                        // A rubber stamp on the receipt.
                        'shrink-0 -rotate-3 rounded-[4px] border-2 px-2 py-0.5 text-xs font-extrabold',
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
          <h2 id="faq-title" className="text-lg">
            Savollar
          </h2>
          <div className="mt-4 flex flex-col rounded-card border border-border bg-card shadow-md">
            {faq.map((item) => (
              <details
                key={item.q}
                className="group border-b border-dashed border-border px-4 py-3 last:border-b-0 open:pb-4"
              >
                <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 font-bold [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="font-hand text-2xl leading-none text-primary-ink transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-pretty text-ink-soft">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
