import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { ArrowRight } from '@/components/icons';
import { DailyUsagePill } from '@/components/practice/daily-usage-pill';
import { AppShell } from '@/components/app-shell';
import { PageHeader } from '@/components/paper/page-header';
import { getCurrentUser } from '@/lib/auth/session';
import { getCatalog, getTopicProgress } from '@/lib/practice/catalog';
import { getDailyUsage } from '@/lib/practice/usage';
import { TEST_QUESTION_COUNT } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { percent } from '@/components/practice/accuracy';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('practice');
  return { title: t('metaTitle') };
}

// Subject, topics, questions, accuracy: one ruled table per exam, the whole row is the link.
const columns =
  'md:grid md:grid-cols-[minmax(0,1fr)_7rem_7rem_12rem_1.5rem] md:items-center md:gap-6';

export default async function PracticePage() {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/practice');

  const [catalog, progress, usage] = await Promise.all([
    getCatalog(),
    getTopicProgress(user.id),
    getDailyUsage(user),
  ]);
  const locale = await getLocale();
  const t = await getTranslations('practice');
  const tc = await getTranslations('common');

  return (
    <AppShell>
      <PageHeader
        title={t('title')}
        note={t('note', { count: TEST_QUESTION_COUNT })}
        actions={<DailyUsagePill usage={usage} />}
      />

      <div className="mt-12 flex flex-col gap-16">
        {catalog.map((exam) => (
          <section key={exam.id} aria-labelledby={`exam-${exam.slug}`}>
            <h2 id={`exam-${exam.slug}`} className="title text-3xl">
              {localize(exam.title, locale)}
            </h2>
            {exam.description ? (
              <p className="mt-2 max-w-prose text-ink-soft">{localize(exam.description, locale)}</p>
            ) : null}

            <div
              aria-hidden="true"
              className={cn(
                'mt-6 hidden border-b-2 border-border-strong pb-2 text-sm text-ink-soft',
                columns,
              )}
            >
              <span>{t('colSubject')}</span>
              <span className="text-right">{t('colTopics')}</span>
              <span className="text-right">{t('colQuestions')}</span>
              <span>{t('colAccuracy')}</span>
              <span />
            </div>
            <ul className="mt-4 border-t-2 border-border-strong md:mt-0 md:border-t-0">
              {exam.subjects.map((subject) => {
                const questionCount = subject.topics.reduce(
                  (sum, topic) => sum + topic.questionCount,
                  0,
                );
                const stats = subject.topics.reduce(
                  (sum, topic) => {
                    const stat = progress.get(topic.id);
                    return stat
                      ? { correct: sum.correct + stat.correct, total: sum.total + stat.total }
                      : sum;
                  },
                  { correct: 0, total: 0 },
                );
                const score = stats.total > 0 ? percent(stats.correct, stats.total) : null;
                return (
                  <li key={subject.id}>
                    <Link
                      href={`/practice/${exam.slug}/${subject.slug}`}
                      className={cn(
                        'group flex items-center gap-4 border-b border-border py-4 transition-colors duration-100 hover:bg-surface-2',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                        columns,
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-semibold">
                          {localize(subject.title, locale)}
                        </span>
                        <span className="block text-sm text-ink-soft md:hidden">
                          {t('subjectMeta', {
                            topics: tc('topicsN', { count: subject.topics.length }),
                            questions: tc('questionsN', { count: questionCount }),
                          })}
                        </span>
                      </span>
                      <span className="hidden text-right data md:block">
                        {subject.topics.length}
                      </span>
                      <span className="hidden text-right data md:block">{questionCount}</span>
                      <span className="flex w-24 shrink-0 items-center gap-3 md:w-auto">
                        {score === null ? (
                          <span className="text-sm text-ink-soft">{t('notStarted')}</span>
                        ) : (
                          <>
                            <span className="w-12 text-right data">{score}%</span>
                            <span
                              aria-hidden="true"
                              className="hidden h-2 flex-1 bg-surface-2 md:block"
                            >
                              <span
                                className="block h-full bg-foreground"
                                style={{ width: `${score}%` }}
                              />
                            </span>
                          </>
                        )}
                      </span>
                      <ArrowRight className="size-5 shrink-0 transition-transform duration-150 group-hover:translate-x-1" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
