import { ChevronLeft, Crown } from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { notFound } from 'next/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { accuracyTone, percent } from '@/components/practice/accuracy';
import { DailyUsagePill } from '@/components/practice/daily-usage-pill';
import { SubjectIcon } from '@/components/practice/subject-icon';
import { AppShell } from '@/components/app-shell';
import { ClientMessages } from '@/components/client-messages';
import { cn } from '@/lib/utils';
import { ruledRow } from '@/components/paper/panel';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { findSubject, getCatalog, getTopicProgress } from '@/lib/practice/catalog';
import { getDailyUsage } from '@/lib/practice/usage';
import { TEST_QUESTION_COUNT } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import { StartTopic } from './_components/start-topic';

type Params = { examSlug: string; subjectSlug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { examSlug, subjectSlug } = await params;
  const found = findSubject(await getCatalog(), examSlug, subjectSlug);
  const t = await getTranslations('practice');
  return { title: found ? localize(found.subject.title, await getLocale()) : t('topicsTitle') };
}

const toneProgress = { success: 'success', warning: 'warning', error: 'warning' } as const;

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
      <div className="max-w-3xl">
        <Link
          href="/practice"
          className="inline-flex min-h-11 items-center gap-1 rounded-field pr-2 text-sm font-semibold text-ink-soft hover:text-foreground focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {localize(exam.title, locale)}
        </Link>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 -rotate-3 place-items-center rounded-[6px] border-2 border-edge bg-primary-soft text-primary-ink shadow-[2px_2px_0_var(--edge)]">
              <SubjectIcon name={subject.icon} className="size-7" />
            </span>
            <div>
              <h1 className="font-display text-[1.75rem] leading-[1.15] sm:text-[2.25rem]">
                {localize(subject.title, locale)}
              </h1>
              <p className="mt-1 font-hand text-xl leading-none text-primary-ink">
                {t('contents', { topics: tc('topicsN', { count: subject.topics.length }) })}
              </p>
            </div>
          </div>
          <DailyUsagePill usage={usage} className="self-start sm:self-auto" />
        </div>

        {/* The table of contents of an exercise book: one ruled sheet, topic numbers in the margin. */}
        <ClientMessages namespaces={['practice']}>
          <ol className="mt-8 rounded-card border border-border bg-card bg-margin shadow-md">
            {subject.topics.map((topic, index) => {
              const stat = progress.get(topic.id);
              const locked = topic.isPremium && !isPro;
              const tone = stat ? accuracyTone(stat.correct, stat.total) : null;
              const title = localize(topic.title, locale);
              return (
                <li
                  key={topic.id}
                  className={cn(
                    'relative flex flex-col gap-4 py-5 pr-5 pl-16 sm:flex-row sm:items-center',
                    ruledRow,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-5 left-0 flex w-10 justify-end font-hand text-2xl leading-none whitespace-nowrap text-error-ink"
                  >
                    {index + 1}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base sm:text-lg">{title}</h2>
                      {topic.isPremium ? (
                        <Badge variant="pro">
                          <Crown aria-hidden="true" />
                          PRO
                        </Badge>
                      ) : null}
                    </div>
                    {topic.description ? (
                      <p className="mt-1 text-sm text-pretty text-ink-soft">
                        {localize(topic.description, locale)}
                      </p>
                    ) : null}
                    {stat && tone ? (
                      <div className="mt-3 flex items-center gap-3">
                        <Progress
                          value={stat.correct}
                          max={stat.total}
                          tone={toneProgress[tone]}
                          className="h-2 max-w-48"
                          aria-label={t('topicAccuracy', { title })}
                        />
                        <span className="text-xs font-semibold whitespace-nowrap text-ink-soft">
                          <span className="tabular-nums">{percent(stat.correct, stat.total)}%</span>{' '}
                          · {t(`tone.${tone}`)} · {t('answersN', { count: stat.total })}
                        </span>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs font-semibold text-ink-soft">
                        {tc('questionsN', { count: topic.questionCount })} ·{' '}
                        <span className="font-hand text-base text-primary-ink">
                          {t('notSolved')}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="shrink-0">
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
