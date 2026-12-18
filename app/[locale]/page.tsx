import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { ClientMessages } from '@/components/client-messages';
import { Plus, PaperPlane } from '@/components/icons';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getCurrentUser } from '@/lib/auth/session';
import { pickGuestQuestion } from '@/lib/landing/guest-question';
import { getLandingStats } from '@/lib/landing/stats';
import { getWeeklyTop } from '@/lib/progress/leaderboard';
import {
  AUTHOR_TELEGRAM_URL,
  BATTLE_BASE_POINTS,
  BATTLE_MAX_SPEED_BONUS,
  BATTLE_QUESTION_TIME_MS,
  FREE_DAILY_QUESTION_LIMIT,
  PRO_PLANS,
  TEST_QUESTION_COUNT,
  WEAK_TOPIC_ACCURACY_THRESHOLD,
  type Locale,
} from '@/lib/shared/constants';
import { formatUzs } from '@/lib/shared/format';
import { localizedSeo } from '@/lib/i18n/seo';
import { monthlyPriceUzs } from '@/lib/shared/pricing';
import { cn } from '@/lib/utils';
import { LiveQuestion } from './_landing/live-question';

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

const steps = ['login', 'practice', 'weak', 'battle'] as const;
const priceRows = ['daily', 'topics', 'explain', 'mistakes', 'battles', 'ranking'] as const;
const faq = ['free', 'rank', 'source', 'battle', 'payment'] as const;
const RANKING_ROWS = 5;

const container = 'mx-auto w-full max-w-7xl px-4 sm:px-6';
const sectionTitle = 'title text-4xl md:text-5xl';
const rowHead = 'py-4 pr-4 text-left align-top text-sm font-normal text-ink-soft';

/*
 * The landing page is a forest screen. The one white object on it is the live question: a real
 * question from the bank, so the first thing a visitor does is use the product. Every number on
 * the page comes from the database.
 */
export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) return redirectTo('/dashboard');

  const locale = (await getLocale()) as Locale;
  const [stats, ranking, question, t] = await Promise.all([
    getLandingStats(),
    getWeeklyTop(RANKING_ROWS),
    pickGuestQuestion(locale),
    getTranslations('landing'),
  ]);
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim();
  const telegramHref = bot ? `https://t.me/${bot}` : '/login';
  const cheapest = Math.min(...PRO_PLANS.map((plan) => monthlyPriceUzs(plan)));
  const seconds = BATTLE_QUESTION_TIME_MS / 1000;
  const percent = Math.round(WEAK_TOPIC_ACCURACY_THRESHOLD * 100);

  const scoreboard = [
    { key: 'students', value: stats.students },
    { key: 'answers', value: stats.answers },
    { key: 'questions', value: stats.questions },
    { key: 'battlesToday', value: stats.battlesToday },
  ] as const;

  return (
    <div className="dark flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1">
        {/* Hero: the title on the left, the live question on the right. */}
        <section className={cn(container, 'grid-12 gap-y-12 pt-12 pb-16 lg:pt-16 lg:pb-24')}>
          <div className="col-span-12 lg:col-span-7 lg:pt-8">
            <h1 className="title text-[3.25rem] text-balance sm:text-4xl md:text-5xl xl:text-[6.5rem]">
              {t('heroTitle')}
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-soft">{t('heroText')}</p>
            <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/login">{t('ctaStart', { count: FREE_DAILY_QUESTION_LIMIT })}</Link>
              </Button>
              <Button asChild size="lg" variant="secondary" leftIcon={<PaperPlane />}>
                <a href={telegramHref}>{t('openTelegram')}</a>
              </Button>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-5">
            <ClientMessages namespaces={['landingLive']}>
              <LiveQuestion initial={question} />
            </ClientMessages>
          </div>
        </section>

        {/* Scoreboard: four counts from the database, split by rules. */}
        <section aria-labelledby="stats" className="border-y border-border">
          <h2 id="stats" className="sr-only">
            {t('stats.title')}
          </h2>
          <dl className={cn(container, 'grid grid-cols-2 md:grid-cols-4')}>
            {scoreboard.map((item, index) => (
              <div
                key={item.key}
                className={cn(
                  'flex flex-col-reverse justify-end gap-2 py-8',
                  index > 0 && 'md:border-l md:border-border md:pl-6',
                  index % 2 === 1 && 'border-l border-border pl-4 sm:pl-6',
                  index > 1 && 'border-t border-border md:border-t-0',
                )}
              >
                <dt className="text-sm text-ink-soft">{t(`stats.${item.key}`)}</dt>
                <dd className="data text-2xl leading-none font-semibold sm:text-3xl lg:text-4xl">
                  <AnimatedNumber value={item.value} />
                </dd>
              </div>
            ))}
          </dl>
          <p className={cn(container, 'pb-4 text-xs text-ink-soft')}>{t('stats.note')}</p>
        </section>

        {/* How it works: four steps on rules. */}
        <section aria-labelledby="how" className={cn(container, 'grid-12 gap-y-8 py-16 md:py-24')}>
          <h2 id="how" className={cn(sectionTitle, 'col-span-12 lg:col-span-4')}>
            {t('how.title')}
          </h2>
          <div className="col-span-12 lg:col-span-8">
            <Table>
              <TableHeader>
                <tr>
                  <TableHead className="w-12">
                    <span className="sr-only">#</span>
                  </TableHead>
                  <TableHead>{t('how.colStep')}</TableHead>
                  <TableHead className="hidden sm:table-cell">{t('how.colResult')}</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {steps.map((step, index) => (
                  <TableRow key={step}>
                    <TableCell className="py-4 align-top data text-ink-soft">{index + 1}</TableCell>
                    <TableCell className="py-4 align-top font-semibold">
                      {t(`how.steps.${step}.title`, { count: TEST_QUESTION_COUNT })}
                      {/* On phones the result sits under the step. */}
                      <p className="mt-2 font-normal text-ink-soft sm:hidden">
                        {t(`how.steps.${step}.text`, { percent })}
                      </p>
                    </TableCell>
                    <TableCell className="hidden py-4 align-top text-ink-soft sm:table-cell">
                      {t(`how.steps.${step}.text`, { percent })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        {/* Battle: the one place with the brand gradient. Small text sits on solid forest. */}
        <section aria-labelledby="battle" className="bg-arena text-white">
          <div className={cn(container, 'grid-12 gap-y-8 pt-16 md:pt-24')}>
            <div className="col-span-12 flex flex-col gap-8 lg:col-span-5">
              <h2 id="battle" className="title text-5xl md:text-6xl">
                {t('battle.title')}
              </h2>
              <div className="flex flex-col items-start gap-6 rounded-card bg-forest p-6">
                <p className="text-base text-pretty">
                  {t('battle.text', { base: BATTLE_BASE_POINTS, bonus: BATTLE_MAX_SPEED_BONUS })}
                </p>
                <p className="text-sm text-ink-soft tabular-nums">
                  {t('battle.today', { count: stats.battlesToday })}
                </p>
                <Button asChild>
                  <Link href="/battle">{t('battle.create')}</Link>
                </Button>
              </div>
            </div>
            <div className="col-span-12 rounded-card bg-forest p-6 lg:col-span-6 lg:col-start-7">
              <h3 className="title text-3xl">{t('battle.rankingTitle')}</h3>
              {ranking.length > 0 ? (
                <Table className="mt-4">
                  <TableHeader>
                    <tr>
                      <TableHead className="w-16">{t('battle.colPlace')}</TableHead>
                      <TableHead>{t('battle.colPlayer')}</TableHead>
                      <TableHead numeric>{t('battle.colXp')}</TableHead>
                    </tr>
                  </TableHeader>
                  <TableBody>
                    {ranking.map((row) => (
                      <TableRow key={`${row.rank}-${row.name}`}>
                        <TableCell className="data">{row.rank}</TableCell>
                        <TableCell className="font-semibold">{row.name}</TableCell>
                        <TableCell numeric className="font-semibold text-lime">
                          {row.xp}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="mt-4 text-base text-ink-soft">{t('battle.rankingEmpty')}</p>
              )}
              <Link
                href="/leaderboard"
                className="mt-4 inline-flex min-h-11 items-center link-ink text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
              >
                {t('battle.rankingLink')}
              </Link>
            </div>
          </div>
          {/* The 15 seconds, set large on the lime end of the gradient. */}
          <div className={cn(container, 'flex items-end gap-4 pt-16 pb-6 text-forest')}>
            <p className="data text-[8rem] leading-[0.8] font-semibold md:text-[14rem]">
              {seconds}
            </p>
            <p className="pb-2 text-lg font-semibold md:text-2xl">{t('battle.seconds')}</p>
          </div>
        </section>

        {/* Free and PRO side by side, row by row. */}
        <section
          aria-labelledby="pricing"
          className={cn(container, 'grid-12 gap-y-8 py-16 md:py-24')}
        >
          <h2 id="pricing" className={cn(sectionTitle, 'col-span-12 lg:col-span-4')}>
            {t('pricing.title')}
          </h2>
          <div className="col-span-12 lg:col-span-8">
            <Table className="table-fixed">
              <TableHeader>
                <tr>
                  <TableHead className="w-[34%]">
                    <span className="sr-only">{t('pricing.colFeature')}</span>
                  </TableHead>
                  <TableHead className="text-base text-foreground">{t('pricing.free')}</TableHead>
                  <TableHead>
                    <span className="inline-block rounded-xs bg-primary px-2 py-1 title text-lg text-primary-foreground">
                      {t('pricing.pro')}
                    </span>
                  </TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {priceRows.map((row) => (
                  <TableRow key={row}>
                    <th scope="row" className={rowHead}>
                      {t(`pricing.rows.${row}.label`)}
                    </th>
                    <TableCell className="py-4 align-top">
                      {t(`pricing.rows.${row}.free`, { count: FREE_DAILY_QUESTION_LIMIT })}
                    </TableCell>
                    <TableCell className="py-4 align-top font-semibold">
                      {t(`pricing.rows.${row}.pro`)}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <th scope="row" className={rowHead}>
                    {t('pricing.priceLabel')}
                  </th>
                  <TableCell className="py-4 align-top font-semibold tabular-nums">
                    {t('pricing.freePrice')}
                  </TableCell>
                  <TableCell className="py-4 align-top">
                    <p className="font-semibold tabular-nums">
                      {t('pricing.proPrice', { price: formatUzs(cheapest, locale) })}
                    </p>
                    <ul className="mt-2 text-xs text-ink-soft tabular-nums">
                      {PRO_PLANS.map((plan) => (
                        <li key={plan.id}>
                          {t('pricing.plan', {
                            months: plan.months,
                            price: formatUzs(plan.priceUzs, locale),
                          })}
                        </li>
                      ))}
                    </ul>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div className="mt-6 flex flex-col items-start gap-4 sm:grid sm:grid-cols-[34%_1fr_1fr] sm:gap-0">
              <span className="hidden sm:block" />
              <div className="sm:pr-4">
                <Button asChild variant="secondary" size="sm">
                  <Link href="/login">{t('pricing.freeButton')}</Link>
                </Button>
              </div>
              <div>
                <Button asChild size="sm">
                  <Link href="/pro">{t('pricing.proButton')}</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ on rules. */}
        <section
          aria-labelledby="faq"
          className={cn(container, 'grid-12 gap-y-8 border-t border-border py-16 md:py-24')}
        >
          <h2 id="faq" className={cn(sectionTitle, 'col-span-12 lg:col-span-4')}>
            {t('faqTitle')}
          </h2>
          <div className="col-span-12 border-t-2 border-border-strong lg:col-span-8">
            {faq.map((item) => (
              <details key={item} className="group border-b border-border">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid [&::-webkit-details-marker]:hidden">
                  {t(`faq.${item}.q`)}
                  <Plus className="size-5 shrink-0 transition-transform duration-150 group-open:rotate-45" />
                </summary>
                <p className="max-w-prose pb-6 text-base text-ink-soft">
                  {t(`faq.${item}.a`, { count: FREE_DAILY_QUESTION_LIMIT })}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* No real reviews yet: say so and ask for one. */}
        <section
          aria-labelledby="reviews"
          className={cn(container, 'grid-12 gap-y-6 border-t border-border py-16 md:py-24')}
        >
          <h2 id="reviews" className={cn(sectionTitle, 'col-span-12 lg:col-span-4')}>
            {t('reviews.title')}
          </h2>
          <div className="col-span-12 flex flex-col items-start gap-6 lg:col-span-8">
            <p className="max-w-prose text-lg text-pretty">{t('reviews.text')}</p>
            <Button asChild variant="secondary" leftIcon={<PaperPlane />}>
              <a href={AUTHOR_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                {t('reviews.button')}
              </a>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
