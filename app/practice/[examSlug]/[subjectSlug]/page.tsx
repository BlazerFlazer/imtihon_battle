import { ChevronLeft, Crown } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { accuracyTone, percent } from '@/components/practice/accuracy';
import { DailyUsagePill } from '@/components/practice/daily-usage-pill';
import { SubjectIcon } from '@/components/practice/subject-icon';
import { SiteHeader } from '@/components/site-header';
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
  return { title: found ? localize(found.subject.title) : 'Mavzular' };
}

const toneLabels = { success: 'Yaxshi', warning: 'Oʻrtacha', error: 'Zaif' } as const;
const toneProgress = { success: 'success', warning: 'warning', error: 'warning' } as const;

export default async function SubjectPage({ params }: { params: Promise<Params> }) {
  const { examSlug, subjectSlug } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/practice/${examSlug}/${subjectSlug}` as Route);

  const [catalog, progress, usage] = await Promise.all([
    getCatalog(),
    getTopicProgress(user.id),
    getDailyUsage(user),
  ]);
  const found = findSubject(catalog, examSlug, subjectSlug);
  if (!found) notFound();
  const { exam, subject } = found;
  const locale = user.language;
  const isPro = isProActive(user);
  const backHref = `/practice/${exam.slug}/${subject.slug}` as Route;

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/practice"
          className="inline-flex min-h-11 items-center gap-1 rounded-field pr-2 text-sm font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {localize(exam.title, locale)}
        </Link>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-card bg-primary-soft text-primary-ink">
              <SubjectIcon name={subject.icon} className="size-7" />
            </span>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              {localize(subject.title, locale)}
            </h1>
          </div>
          <DailyUsagePill usage={usage} className="self-start sm:self-auto" />
        </div>

        <ul className="mt-8 flex flex-col gap-3">
          {subject.topics.map((topic) => {
            const stat = progress.get(topic.id);
            const locked = topic.isPremium && !isPro;
            const tone = stat ? accuracyTone(stat.correct, stat.total) : null;
            const title = localize(topic.title, locale);
            return (
              <li
                key={topic.id}
                className="flex flex-col gap-4 rounded-card border border-border bg-card p-5 shadow-(--elev-sm) sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold">{title}</h2>
                    {topic.isPremium ? (
                      <Badge variant="pro">
                        <Crown aria-hidden="true" />
                        PRO
                      </Badge>
                    ) : null}
                  </div>
                  {topic.description ? (
                    <p className="mt-1 text-sm text-pretty text-muted-foreground">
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
                        aria-label={`${title}: aniqlik`}
                      />
                      <span className="text-xs font-semibold whitespace-nowrap text-muted-foreground">
                        <span className="tabular-nums">{percent(stat.correct, stat.total)}%</span> ·{' '}
                        {toneLabels[tone]} · {stat.total} javob
                      </span>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs font-semibold text-muted-foreground">
                      {topic.questionCount} savol · hali yechilmagan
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
        </ul>
      </main>
    </div>
  );
}
