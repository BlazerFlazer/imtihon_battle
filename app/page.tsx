import { Check, LogIn, MessageCircleQuestion, Send, Sparkles } from 'lucide-react';
import type { Metadata, Route } from 'next';
import { unstable_cache } from 'next/cache';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { AUTHOR_TELEGRAM_URL, FREE_DAILY_QUESTION_LIMIT, PRO_PLANS } from '@/lib/shared/constants';
import { formatNumber, formatUzs } from '@/lib/shared/format';
import { monthlyPriceUzs } from '@/lib/shared/pricing';
import { BattleDemo } from './_landing/battle-demo';
import { PhoneMockup } from './_landing/phone-mockup';

export const metadata: Metadata = {
  title: { absolute: 'Imtihon Battle — DTM va IELTSga doʻstlar bilan tayyorlaning' },
  description:
    'Mavzuli testlar, zaif joylar tahlili, jonli battlelar va haftalik reyting. Sayt va Telegram Mini App.',
};

const getLandingStats = unstable_cache(
  async () => {
    const [users, practice, battle, battles] = await Promise.all([
      db.user.count({ where: { isBanned: false } }),
      db.answer.count(),
      db.battleAnswer.count(),
      db.battle.count({ where: { status: 'FINISHED' } }),
    ]);
    return { users, answers: practice + battle, battles };
  },
  ['landing-stats'],
  { revalidate: 300 },
);

const steps = [
  {
    title: 'Telegram orqali kiring',
    text: 'Parol va roʻyxatdan oʻtish shart emas: bir bosishda saytda yoki botdagi Mini App’da.',
  },
  {
    title: 'Mavzular boʻyicha mashq qiling',
    text: 'Har bir javobdan keyin izoh. Tizim zaif mavzularingizni topib, ular ustida ishlashni taklif qiladi.',
  },
  {
    title: 'Doʻstlar bilan bellashing',
    text: '6 xonali kod bilan battle oching, sinfdoshlarni chaqiring va haftalik reytingda yuqoriga chiqing.',
  },
];

const freeFeatures = [
  `Kuniga ${FREE_DAILY_QUESTION_LIMIT} ta savol`,
  'Asosiy mavzular',
  'Jonli battlelar — cheklovsiz',
  'Reyting, seriya va nishonlar',
];
const proFeatures = [
  'Cheksiz savollar',
  'Premium mavzular',
  'Bosqichma-bosqich toʻliq yechimlar',
  'Xatolar ustida chuqur ishlash',
];

const faq = [
  {
    q: 'Bu bepulmi?',
    a: `Ha. Har kuni ${FREE_DAILY_QUESTION_LIMIT} ta savol, battlelar va reyting bepul. PRO esa cheksiz mashq va toʻliq yechimlarni ochadi.`,
  },
  {
    q: 'PRO reytingda ustunlik beradimi?',
    a: 'Yoʻq. Reytingni sotib olib boʻlmaydi: oʻrin faqat toʻgʻri javoblar va faollik bilan olinadi, PRO hech qanday qoʻshimcha XP bermaydi.',
  },
  {
    q: 'Savollar qayerdan olingan?',
    a: 'Barcha savollar DTM va IELTS formatiga moslab, loyiha uchun alohida yozilgan. Xato topsangiz, savol ostidagi «Xato haqida xabar berish» tugmasini bosing.',
  },
  {
    q: 'Battle qanday oʻtadi?',
    a: 'Hamma bir vaqtda bitta savolni koʻradi, 15 soniya vaqt bor. Toʻgʻri va tez javob koʻproq ball beradi. Sinfda katta ekranga «Proyektor» rejimini chiqarish mumkin.',
  },
  {
    q: 'PRO uchun qanday toʻlayman?',
    a: 'Karta orqali oʻtkazma qilib, chek rasmini yuborasiz. Administrator tekshirgach, PRO darhol yoqiladi va bot orqali xabar keladi.',
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect('/dashboard' as Route);

  const stats = await getLandingStats();
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim();
  const telegramHref = bot ? `https://t.me/${bot}` : '/login';
  const cheapest = Math.min(...PRO_PLANS.map((plan) => monthlyPriceUzs(plan)));

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 right-[-10%] size-[36rem] rounded-full bg-primary/25 blur-3xl"
          />
          <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-20">
            <div>
              <h1 className="text-[2.5rem] leading-[1.05] font-extrabold tracking-tight text-balance sm:text-[3.5rem]">
                DTM va IELTSga doʻstlar bilan, oʻyindek tayyorlaning
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted-foreground">
                Mavzuli testlar, zaif joylar tahlili va 15 soniyalik jonli battlelar. Saytda ham,
                Telegram ichida ham.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" leftIcon={<LogIn />}>
                  <Link href="/login">Bepul boshlash</Link>
                </Button>
                <Button asChild size="lg" variant="secondary" leftIcon={<Send />}>
                  <a href={telegramHref}>Telegramda ochish</a>
                </Button>
              </div>
              <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
                {[
                  { label: 'oʻquvchi', value: stats.users },
                  { label: 'yechilgan savol', value: stats.answers },
                  { label: 'battle', value: stats.battles },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col">
                    <dt className="text-sm text-muted-foreground">{item.label}</dt>
                    <dd className="order-first text-2xl font-extrabold tabular-nums sm:text-3xl">
                      {formatNumber(item.value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <PhoneMockup />
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 id="how" className="text-2xl font-extrabold sm:text-3xl">
            Qanday ishlaydi
          </h2>
          <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-card border border-border bg-card p-6">
                <span className="grid size-10 place-items-center rounded-full bg-primary text-lg font-extrabold text-primary-foreground">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-extrabold">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Battle demo */}
        <section aria-labelledby="demo" className="bg-muted/40 py-14">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 id="demo" className="text-2xl font-extrabold sm:text-3xl">
              Battleni hoziroq sinab koʻring
            </h2>
            <p className="mt-2 max-w-prose text-muted-foreground">
              Haqiqiy oʻyinda vaqt va ballarni server hisoblaydi, natijalar esa har savoldan keyin
              jonli jadvalda almashadi.
            </p>
            <div className="mt-6">
              <BattleDemo />
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section aria-labelledby="pricing" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 id="pricing" className="text-2xl font-extrabold sm:text-3xl">
            Tariflar
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-card border border-border bg-card p-6">
              <h3 className="text-xl font-extrabold">Bepul</h3>
              <p className="mt-1 text-3xl font-extrabold">0 soʻm</p>
              <ul className="mt-5 flex flex-col gap-2">
                {freeFeatures.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check className="size-5 shrink-0 text-success-ink" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button asChild variant="secondary" className="mt-6 w-full">
                <Link href="/login">Bepul boshlash</Link>
              </Button>
            </div>
            <div className="relative rounded-card bg-gradient-pro p-[3px] shadow-(--elev-lg)">
              <div className="h-full rounded-[calc(var(--radius-card)-3px)] bg-card p-6">
                <h3 className="flex items-center gap-2 text-xl font-extrabold">
                  PRO <Sparkles className="size-5 text-pro-to" aria-hidden="true" />
                </h3>
                <p className="mt-1 text-3xl font-extrabold">
                  {formatUzs(cheapest)}
                  <span className="text-base font-semibold text-muted-foreground"> / oydan</span>
                </p>
                <ul className="mt-5 flex flex-col gap-2">
                  {proFeatures.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <Check className="size-5 shrink-0 text-pro-to" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-muted-foreground">
                  {PRO_PLANS.map((plan) => `${plan.months} oy — ${formatUzs(plan.priceUzs)}`).join(
                    ' · ',
                  )}
                </p>
                <Button asChild variant="pro" className="mt-6 w-full">
                  <Link href={'/pro' as Route}>PRO olish</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq" className="mx-auto max-w-3xl px-4 pb-14 sm:px-6">
          <h2 id="faq" className="text-2xl font-extrabold sm:text-3xl">
            Koʻp soʻraladigan savollar
          </h2>
          <div className="mt-6 flex flex-col divide-y divide-border rounded-card border border-border bg-card">
            {faq.map((item) => (
              <details key={item.q} className="group px-5 py-4">
                <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-4 font-bold">
                  {item.q}
                  <span
                    className="text-xl text-muted-foreground transition-transform group-open:rotate-45"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Feedback */}
        <section aria-labelledby="feedback" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="flex flex-col items-start gap-5 rounded-card bg-gradient-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:p-8">
            <MessageCircleQuestion className="size-12 shrink-0" aria-hidden="true" />
            <div className="flex-1">
              <h2 id="feedback" className="text-2xl font-extrabold">
                Gʻoya bormi yoki xato topdingizmi?
              </h2>
              <p className="mt-1 text-primary-foreground/85">
                Loyiha muallifiga Telegramda yozing — har bir xabar oʻqiladi.
              </p>
            </div>
            <Button asChild variant="secondary" size="lg" leftIcon={<Send />}>
              <a href={AUTHOR_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                Telegramda yozish
              </a>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
