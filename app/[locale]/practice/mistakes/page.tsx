import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { percent } from '@/components/practice/accuracy';
import { AppShell } from '@/components/app-shell';
import { ClientMessages } from '@/components/client-messages';
import { PageHeader } from '@/components/paper/page-header';
import { Check } from '@/components/icons';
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
      <div className="max-w-4xl">
        <PageHeader title={t('title')} note={t('note')} description={t('description')} />
        <ul className="mt-6 flex flex-col gap-2">
          {rules.map((rule) => (
            <li key={rule} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 size-4 shrink-0 text-success-ink" />
              {rule}
            </li>
          ))}
        </ul>

        {topics.length === 0 ? (
          <EmptyState
            className="mt-10 border-t-2 border-border-strong pt-6"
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
            {/* The mistakes test: one row with its button, open to PRO only. */}
            <section className="mt-10 flex flex-col gap-4 rounded-sm border-2 border-border-strong p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-prose">
                <h2 className="title text-2xl">{isPro ? t('readyTitle') : t('proTitle')}</h2>
                <p className="mt-1 text-sm text-ink-soft">
                  {isPro
                    ? t('readyText', {
                        count: TEST_QUESTION_COUNT,
                        topics: Math.min(5, topics.length),
                      })
                    : t('proText')}
                </p>
              </div>
              {isPro ? (
                <ClientMessages namespaces={['mistakes']}>
                  <StartMistakes resumable={unfinished !== null} />
                </ClientMessages>
              ) : (
                <WebOnly>
                  <Button asChild size="lg">
                    <Link href={PRO_HREF}>{t('unlock')}</Link>
                  </Button>
                </WebOnly>
              )}
            </section>

            <h2 className="mt-12 title text-2xl">{t('weakTitle')}</h2>
            {/* Weakest first. */}
            <ol className="mt-4 border-t-2 border-border-strong">
              {topics.map((topic, index) => (
                <li
                  key={topic.id}
                  className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-border py-5 sm:grid-cols-[2.5rem_minmax(0,1fr)_5rem_auto] sm:items-center"
                >
                  <span aria-hidden="true" className="pt-1 data text-ink-soft sm:self-start">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="text-lg font-semibold">{localize(topic.title, locale)}</p>
                    <p className="mt-1 text-sm text-ink-soft">
                      {localize(topic.subjectTitle, locale)}
                      {', '}
                      {tc('answersN', { count: topic.total })}
                      {topic.lastWrongAt
                        ? t('lastWrong', { date: formatDay(topic.lastWrongAt, locale) })
                        : ''}
                    </p>
                    <Progress
                      value={topic.correct}
                      max={topic.total}
                      tone="warning"
                      className="mt-3 h-2 max-w-56"
                      aria-label={`${localize(topic.title, locale)}: ${tc('accuracy')}`}
                    />
                  </div>
                  <span className="col-start-2 data text-2xl font-semibold text-error-ink sm:col-start-3 sm:text-right">
                    {percent(topic.correct, topic.total)}%
                  </span>
                  <Button
                    asChild
                    variant="secondary"
                    size="sm"
                    className="col-start-2 justify-self-start sm:col-start-4"
                  >
                    <Link href={`/practice/${topic.examSlug}/${topic.subjectSlug}`}>
                      {t('goTopic')}
                    </Link>
                  </Button>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </AppShell>
  );
}
