import { LogIn, Plus, Send } from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { unstable_cache } from 'next/cache';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { ClientMessages } from '@/components/client-messages';
import { SiteFooter } from '@/components/site-footer';
import { InkCheck, InkCircle, InkArrow, InkUnderline } from '@/components/ink/marks';
import { SiteHeader } from '@/components/site-header';
import { Scene3D } from '@/components/three/scene-3d';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { RevealText, revealSpan } from '@/components/motion/reveal-text';
import { Button } from '@/components/ui/button';
import { Tape } from '@/components/ui/card';
import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { AUTHOR_TELEGRAM_URL, FREE_DAILY_QUESTION_LIMIT, PRO_PLANS } from '@/lib/shared/constants';
import { formatUzs } from '@/lib/shared/format';
import { localizedSeo } from '@/lib/i18n/seo';
import { cn } from '@/lib/utils';
import { monthlyPriceUzs } from '@/lib/shared/pricing';
import { BattleDemoLazy } from './_landing/battle-demo-lazy';
import { MarginNote } from './_landing/margin-note';
import { Reveal } from './_landing/reveal';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations('landing');
  const title = t('metaTitle');
  const description = t('metaDescription');
  const seo = localizedSeo('/', locale);
  return {
    title: { absolute: title },
    description,
    alternates: seo.alternates,
    openGraph: { ...seo.openGraph, title, description },
  };
}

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

const steps = ['login', 'practice', 'battle'] as const;
const freeFeatures = ['daily', 'topics', 'battles', 'ranking'] as const;
const proFeatures = ['unlimited', 'premium', 'solutions', 'mistakes'] as const;
const faq = ['free', 'rank', 'source', 'battle', 'payment'] as const;

/* The three "how it works" sheets differ on purpose: a ruled page, a grid page, a taped note. */
const sheetStyles = [
  'bg-card bg-margin pl-16 md:-rotate-2',
  'bg-card bg-grid md:mt-10 md:rotate-1',
  'bg-card md:-rotate-1',
];

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) return redirectTo('/dashboard');

  const stats = await getLandingStats();
  const locale = await getLocale();
  const t = await getTranslations('landing');
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim();
  const telegramHref = bot ? `https://t.me/${bot}` : '/login';
  const cheapest = Math.min(...PRO_PLANS.map((plan) => monthlyPriceUzs(plan)));

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero: exercise-book grid, the heading first (it is the LCP), the cube beside it. */}
        <section className="relative overflow-hidden border-b border-border bg-grid">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-4 px-4 pt-10 pb-12 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-8 lg:py-20">
            <div>
              <h1 className="font-display text-[2rem] leading-[1.1] sm:text-[2.75rem] lg:text-[3.4rem]">
                <RevealText text={t.raw('heroTitle') as string} />
              </h1>
              <p className="mt-5 max-w-xl text-lg text-ink-soft">
                {/* The second line trails the heading by ~120 ms. */}
                <RevealText
                  text={t('heroText')}
                  delay={120 + revealSpan(t.raw('heroTitle') as string) / 2}
                  step={18}
                />
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Button asChild size="lg" leftIcon={<LogIn />}>
                  <Link href="/login">{t('startFree')}</Link>
                </Button>
                <Button asChild size="lg" variant="secondary" leftIcon={<Send />}>
                  <a href={telegramHref}>{t('openTelegram')}</a>
                </Button>
              </div>
              {/* Live numbers, jotted down in pen. */}
              <dl className="mt-10 flex flex-wrap gap-x-9 gap-y-5">
                {[
                  { label: t('statStudents'), value: stats.users },
                  { label: t('statAnswers'), value: stats.answers },
                  { label: t('statBattles'), value: stats.battles },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col">
                    <dt className="font-hand text-xl leading-none text-ink-soft">{item.label}</dt>
                    <dd className="order-first">
                      <AnimatedNumber
                        value={item.value}
                        className="font-display text-2xl text-primary-ink sm:text-3xl"
                      />
                      <InkUnderline className="h-2 w-full text-primary-ink opacity-60" />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            {/* On phones the cube stays small, so the heading (not the 3D placeholder) is the LCP. */}
            <div className="relative mx-auto flex w-full max-w-[26rem] justify-end lg:max-w-none">
              <Scene3D kind="cube" priority className="w-52 sm:w-full" />
              <MarginNote
                arrow="right"
                className="absolute top-1/2 left-0 -translate-y-1/2 sm:top-auto sm:bottom-6 sm:translate-y-0"
              >
                {t('tryIt')}
              </MarginNote>
            </div>
          </div>
        </section>

        {/* How it works: three different sheets joined by hand-drawn arrows. */}
        <section aria-labelledby="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="how" className="font-display text-2xl sm:text-[2.25rem]">
              {t('howTitle')}
            </h2>
            <MarginNote arrow="none">{t('howNote')}</MarginNote>
          </div>
          <Reveal as="ol" className="mt-10 grid grid-cols-1 gap-14 md:grid-cols-3 md:gap-12">
            {steps.map((step, index) => (
              <li
                key={step}
                className={cn(
                  'relative animate-place rounded-card border border-border p-6 shadow-md',
                  sheetStyles[index],
                )}
                style={{ animationDelay: `${index * 140}ms` }}
              >
                {index === 2 ? <Tape /> : null}
                <span className="relative grid size-12 place-items-center font-display text-xl text-ink">
                  {index + 1}
                  <InkCircle className="absolute -inset-2 size-16 text-primary-ink" />
                </span>
                <h3 className="mt-5 text-base lg:text-lg">{t(`steps.${step}.title`)}</h3>
                <p className={cn('mt-2 leading-8 text-ink-soft', index === 0 && 'bg-lines')}>
                  {t(`steps.${step}.text`)}
                </p>
                {index < steps.length - 1 ? (
                  <InkArrow
                    className={cn(
                      'absolute h-9 w-16 text-primary-ink',
                      '-bottom-12 left-1/2 -translate-x-1/2 rotate-90',
                      'md:top-14 md:-right-14 md:bottom-auto md:left-auto md:translate-x-0',
                      index === 0 ? 'md:rotate-12' : 'md:-rotate-12',
                    )}
                  />
                ) : null}
              </li>
            ))}
          </Reveal>
        </section>

        {/* Battle demo on the thermal map. */}
        <Reveal
          as="section"
          live
          aria-labelledby="demo"
          className="relative animate-thermal overflow-hidden bg-thermal"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:items-center lg:py-20">
            <div className="text-ink">
              <h2 id="demo" className="font-display text-2xl sm:text-[2.25rem]">
                {t('demoTitle')}
              </h2>
              <p className="mt-3 max-w-prose leading-7">{t('demoText')}</p>
              <MarginNote arrow="right" className="mt-6 hidden lg:inline-flex">
                {t('demoNote')}
              </MarginNote>
            </div>
            <ClientMessages namespaces={['landingDemo']}>
              <BattleDemoLazy />
            </ClientMessages>
          </div>
        </Reveal>

        {/* Pricing: a plain paper sheet and the PRO foil with a crystal behind fluted glass. */}
        <section
          aria-labelledby="pricing"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20"
        >
          <h2 id="pricing" className="font-display text-2xl sm:text-[2.25rem]">
            {t('pricingTitle')}
          </h2>
          <div className="mt-10 grid grid-cols-1 items-start gap-10 md:grid-cols-2 md:gap-8">
            <div className="rounded-card border border-border bg-card bg-margin p-6 pl-16 shadow-md md:-rotate-1">
              <h3 className="text-xl">{t('free')}</h3>
              <p className="mt-1 font-display text-3xl">{t('freePrice')}</p>
              <ul className="mt-5 flex flex-col bg-lines">
                {freeFeatures.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 leading-8">
                    <InkCheck animate={false} className="size-6 shrink-0 text-success-ink" />
                    {t(`freeFeatures.${feature}`, { count: FREE_DAILY_QUESTION_LIMIT })}
                  </li>
                ))}
              </ul>
              <Button asChild variant="secondary" className="mt-6 w-full">
                <Link href="/login">{t('startFree')}</Link>
              </Button>
            </div>

            <div className="relative">
              <MarginNote arrow="down" className="absolute -top-14 left-4 md:-left-4">
                {t('noBuyingRank')}
              </MarginNote>
              <div className="edge-glow relative isolate overflow-hidden rounded-card border-2 border-edge bg-gradient-pro shadow-(--elev-sticker) md:rotate-1">
                <div className="pointer-events-none absolute -top-6 -right-8 -z-10 w-60 sm:w-72">
                  <Scene3D kind="crystal" />
                </div>
                <div className="m-3 mt-32 rounded-[6px] border border-white/60 bg-fluted p-6 text-pro-foreground sm:mt-36">
                  <h3 className="text-xl">PRO</h3>
                  <p className="mt-1 font-display text-[1.75rem] sm:text-3xl md:text-[1.75rem] lg:text-3xl">
                    {t.rich('priceFrom', {
                      price: formatUzs(cheapest, locale),
                      p: (chunks) => <span className="whitespace-nowrap">{chunks}</span>,
                      s: (chunks) => (
                        <span className="font-sans text-base font-semibold">{chunks}</span>
                      ),
                    })}
                  </p>
                  <ul className="mt-5 flex flex-col">
                    {proFeatures.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 leading-8 font-semibold">
                        <InkCheck animate={false} className="size-6 shrink-0 text-[#2747d6]" />
                        {t(`proFeatures.${feature}`)}
                      </li>
                    ))}
                  </ul>
                  <ul className="mt-4 text-sm font-semibold">
                    {PRO_PLANS.map((plan) => (
                      <li key={plan.months} className="tabular-nums">
                        {t('planLine', {
                          months: plan.months,
                          price: formatUzs(plan.priceUzs, locale),
                        })}
                      </li>
                    ))}
                  </ul>
                  <Button asChild variant="pro" className="mt-6 w-full">
                    <Link href={'/pro'}>{t('getPro')}</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ: the back of an exam sheet — ruled lines, a red margin, numbers in the margin. */}
        <section aria-labelledby="faq" className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 lg:pb-20">
          <h2 id="faq" className="font-display text-2xl sm:text-[2.25rem]">
            {t('faqTitle')}
          </h2>
          <div className="mt-8 rounded-card border border-border bg-card bg-ruled shadow-md">
            {faq.map((item, index) => (
              <details key={item} className="group relative pr-4 pl-14">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 leading-8 font-bold [&::-webkit-details-marker]:hidden">
                  <span
                    aria-hidden="true"
                    className="absolute top-4 left-3 w-8 text-center font-hand text-2xl leading-8 text-error-ink"
                  >
                    {index + 1}.
                  </span>
                  {t(`faq.${item}.q`)}
                  <Plus
                    className="size-5 shrink-0 text-primary-ink transition-transform group-open:rotate-45"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pb-8 leading-8 text-ink-soft">
                  {t(`faq.${item}.a`, { count: FREE_DAILY_QUESTION_LIMIT })}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Feedback: a sticky note. */}
        <section aria-labelledby="feedback" className="px-4 pb-20 sm:px-6">
          <Reveal className="mx-auto max-w-xl">
            <div className="relative -rotate-1 animate-place rounded-[3px] fill-grain p-7 pt-9 text-[#1c2340] shadow-(--elev-md) [--fill:linear-gradient(var(--marker),var(--marker))] sm:p-9">
              <Tape className="[--fill:linear-gradient(rgb(255_255_255/0.55),rgb(255_255_255/0.55))]" />
              <h2 id="feedback" className="font-display text-2xl">
                {t('feedbackTitle')}
              </h2>
              <p className="mt-2 font-hand text-2xl leading-tight">{t('feedbackText')}</p>
              <Button asChild className="mt-6" leftIcon={<Send />}>
                <a href={AUTHOR_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                  {t('feedbackButton')}
                </a>
              </Button>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
