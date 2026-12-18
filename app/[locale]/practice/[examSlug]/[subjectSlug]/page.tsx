import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { notFound } from 'next/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { accuracyTone, percent } from '@/components/practice/accuracy';
import { DailyUsagePill } from '@/components/practice/daily-usage-pill';
import { AppShell } from '@/components/app-shell';
import { ClientMessages } from '@/components/client-messages';
import { ArrowLeft } from '@/components/icons';
import { PageHeader } from '@/components/paper/page-header';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { findSubject, getCatalog, getTopicProgress } from '@/lib/practice/catalog';
import { getDailyUsage } from '@/lib/practice/usage';
import { TEST_QUESTION_COUNT } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { StartTopic } from './_components/start-topic';

type Params = { examSlug: string; subjectSlug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { examSlug, subjectSlug } = await params;
  const found = findSubject(await getCatalog(), examSlug, subjectSlug);
  const t = await getTranslations('practice');
  return { title: found ? localize(found.subject.title, await getLocale()) : t('topicsTitle') };
}

const toneProgress = { success: 'success', warning: 'warning', error: 'warning' } as const;
const toneText = {
  success: 'text-success-ink',
  warning: 'text-warning-ink',
  error: 'text-error-ink',
} as const;

export default async function SubjectPage({ params }: { params: Promise<Params> }) {
  const { examSlug, subjectSlug } = await params;
  const user = await getCurrentUser();
  if (!user) return redirectTo(`/login?next=/practice/${examSlug}/${subjectSlug}`);

  const [catalog, progress, usage] = await Promise.all([
    getCatalog(),
    getTopicProgress(user.id),
    getDailyUsage(user),
  ]);
  const found = findSubject(catalog, examSlug, subjectSlug);
  if (!found) notFound();
  const { exam, subject } = found;
  const locale = await getLocale();
  const t = await getTranslations('practice');
  const tc = await getTranslations('common');
  const isPro = isProActive(user);
  const backHref = `/practice/${exam.slug}/${subject.slug}`;

  return (
    <AppShell>
      <div className="max-w-4xl">
        <Link
          href="/practice"
          className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded-xs px-1 text-sm font-semibold text-ink-soft hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <ArrowLeft className="size-4" />
          {localize(exam.title, locale)}
        </Link>
        <PageHeader
          className="mt-2"
          title={localize(subject.title, locale)}
          note={t('contents', { topics: tc('topicsN', { count: subject.topics.length }) })}
          actions={<DailyUsagePill usage={usage} />}
        />

        <ClientMessages namespaces={['practice']}>
          <ol className="mt-10 border-t-2 border-border-strong">
            {subject.topics.map((topic, index) => {
              const stat = progress.get(topic.id);
              const locked = topic.isPremium && !isPro;
              const tone = stat ? accuracyTone(stat.correct, stat.total) : null;
              const title = localize(topic.title, locale);
              return (
                <li
                  key={topic.id}
                  className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-4 border-b border-border py-5 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] sm:items-center"
                >
                  <span aria-hidden="true" className="pt-1 data text-ink-soft sm:self-start">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-sans text-lg font-semibold">{title}</h2>
                      {topic.isPremium ? (
                        <span className="rounded-xs bg-primary px-1.5 text-xs leading-5 font-semibold text-primary-foreground">
                          PRO
                        </span>
                      ) : null}
                    </div>
                    {topic.description ? (
                      <p className="mt-1 max-w-prose text-sm text-pretty text-ink-soft">
                        {localize(topic.description, locale)}
                      </p>
                    ) : null}
                    {stat && tone ? (
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                        <Progress
                          value={stat.correct}
                          max={stat.total}
                          tone={toneProgress[tone]}
                          className="h-2 w-40"
                          aria-label={t('topicAccuracy', { title })}
                        />
                        <span className={cn('data font-semibold', toneText[tone])}>
                          {percent(stat.correct, stat.total)}%
                        </span>
                        <span className="text-ink-soft">{t(`tone.${tone}`)}</span>
                        <span className="text-ink-soft">
                          {t('answersN', { count: stat.total })}
                        </span>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-ink-soft">
                        {t('notSolvedN', {
                          questions: tc('questionsN', { count: topic.questionCount }),
                        })}
                      </p>
                    )}
                  </div>
                  <div className="col-start-2 sm:col-start-3">
                    <StartTopic
                      topicId={topic.id}
                      topicTitle={title}
                      questionCount={Math.min(TEST_QUESTION_COUNT, topic.questionCount)}
                      locked={locked}
                      limitReached={usage.remaining === 0}
                      resetsAt={usage.resetsAt}
                      backHref={backHref}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        </ClientMessages>
      </div>
    </AppShell>
  );
}
