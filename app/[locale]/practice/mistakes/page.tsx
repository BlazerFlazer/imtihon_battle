import { Check, Crown, Lock, Target, TriangleAlert } from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { accuracyTone, percent } from '@/components/practice/accuracy';
import { AppShell } from '@/components/app-shell';
import { ClientMessages } from '@/components/client-messages';
import { PageHeader } from '@/components/paper/page-header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { db } from '@/lib/db';
import { getWeakTopics } from '@/lib/practice/mistakes';
import { PRO_HREF } from '@/lib/routes';
import { WebOnly } from '@/lib/tma/mini-app';
import {
  PRACTICE_RESUME_HOURS,
  TEST_QUESTION_COUNT,
  WEAK_TOPIC_ACCURACY_THRESHOLD,
  WEAK_TOPIC_MIN_ANSWERS,
} from '@/lib/shared/constants';
import { formatDay } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { StartMistakes } from './_components/start-mistakes';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('mistakes');
  return { title: t('metaTitle') };
}

export default async function MistakesPage() {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/practice/mistakes');

  const isPro = isProActive(user);
  const [topics, unfinished] = await Promise.all([
    getWeakTopics(user.id),
    isPro
      ? db.testAttempt.findFirst({
          where: {
            userId: user.id,
            mode: 'MISTAKES',
            finishedAt: null,
            startedAt: { gte: new Date(Date.now() - PRACTICE_RESUME_HOURS * 3600_000) },
          },
          select: { id: true },
        })
      : null,
  ]);
  const locale = await getLocale();
  const t = await getTranslations('mistakes');
  const tc = await getTranslations('common');
  const rules = [
    t('ruleAccuracy', { percent: Math.round(WEAK_TOPIC_ACCURACY_THRESHOLD * 100) }),
    t('ruleAnswers', { count: WEAK_TOPIC_MIN_ANSWERS }),
    t('ruleNewest'),
  ];

  return (
    <AppShell>
      <div className="max-w-3xl">
        <PageHeader title={t('title')} note={t('note')} description={t('description')} />
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
          {rules.map((rule) => (
            <li key={rule} className="inline-flex items-center gap-1.5 text-sm font-semibold">
              <Check className="size-4 text-success-ink" strokeWidth={3} aria-hidden="true" />
              {rule}
            </li>
          ))}
        </ul>

        {topics.length === 0 ? (
          <EmptyState
            className="mt-8 rounded-card border border-border bg-card"
            art={<Target className="size-9 text-primary-ink" />}
            title={t('emptyTitle')}
            note={t('emptyNote')}
            description={t('emptyText', { count: WEAK_TOPIC_MIN_ANSWERS })}
            action={
              <Button asChild>
                <Link href="/practice">{t('practice')}</Link>
              </Button>
            }
          />
        ) : (
          <>
            {isPro ? (
              <section className="bg-grid mt-8 flex flex-col gap-4 rounded-card border-2 border-edge bg-card p-5 shadow-(--elev-sticker) sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg">{t('readyTitle')}</h2>
                  <p className="text-sm text-ink-soft">
                    {t('readyText', {
                      count: TEST_QUESTION_COUNT,
                      topics: Math.min(5, topics.length),
                    })}
                  </p>
                </div>
                <ClientMessages namespaces={['mistakes']}>
                  <StartMistakes resumable={unfinished !== null} />
                </ClientMessages>
              </section>
            ) : (
              <section className="mt-8 overflow-hidden rounded-card border-2 border-edge bg-card shadow-(--elev-sticker)">
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="grid size-11 shrink-0 -rotate-6 place-items-center rounded-full border-2 border-edge fill-grain text-pro-foreground [--fill:var(--iridescent)]">
                      <Lock className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-lg">{t('proTitle')}</h2>
                      <p className="text-sm text-ink-soft">{t('proText')}</p>
                    </div>
                  </div>
                  <WebOnly>
                    <Button asChild variant="pro" size="lg" leftIcon={<Crown />}>
                      <Link href={PRO_HREF}>{t('unlock')}</Link>
                    </Button>
                  </WebOnly>
                </div>
              </section>
            )}

            <h2 className="mt-8 text-lg">{t('weakTitle')}</h2>
            {/* Weakest first, numbered in red in the margin of one ruled sheet. */}
            <ol className="bg-margin shadow-md mt-3 rounded-card border border-border bg-card">
              {topics.map((topic, index) => {
                const tone = accuracyTone(topic.correct, topic.total);
                return (
                  <li
                    key={topic.id}
                    className="relative flex flex-col gap-3 border-b border-dashed border-border py-4 pr-4 pl-16 last:border-b-0 sm:flex-row sm:items-center"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-4 left-0 flex w-10 justify-end font-hand text-2xl leading-none whitespace-nowrap text-error-ink"
                    >
                      {index + 1}.
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">{localize(topic.title, locale)}</p>
                      <p className="text-sm text-ink-soft">
                        {localize(topic.subjectTitle, locale)} ·{' '}
                        {tc('answersN', { count: topic.total })}
                        {topic.lastWrongAt
                          ? t('lastWrong', { date: formatDay(topic.lastWrongAt, locale) })
                          : ''}
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        <Progress
                          value={topic.correct}
                          max={topic.total}
                          tone="warning"
                          className="h-2 max-w-56"
                          aria-label={`${localize(topic.title, locale)}: ${tc('accuracy')}`}
                        />
                        <span className="flex items-center gap-1 text-sm font-bold tabular-nums">
                          {tone === 'error' ? (
                            <TriangleAlert className="size-4 text-error-ink" aria-hidden="true" />
                          ) : null}
                          {percent(topic.correct, topic.total)}%
                        </span>
                      </div>
                    </div>
                    <Button
                      asChild
                      variant="secondary"
                      size="sm"
                      className="self-start sm:self-center"
                    >
                      <Link href={`/practice/${topic.examSlug}/${topic.subjectSlug}`}>
                        {t('goTopic')}
                      </Link>
                    </Button>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </AppShell>
  );
}
