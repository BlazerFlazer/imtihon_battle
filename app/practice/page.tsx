import { ChevronRight } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { DailyUsagePill } from '@/components/practice/daily-usage-pill';
import { SubjectIcon } from '@/components/practice/subject-icon';
import { SiteHeader } from '@/components/site-header';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import { getCatalog, getTopicProgress } from '@/lib/practice/catalog';
import { getDailyUsage } from '@/lib/practice/usage';
import { formatNumber } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { percent } from '@/components/practice/accuracy';

export const metadata: Metadata = { title: 'Mashq qilish' };

const subjectTones = [
  'bg-primary-soft text-primary-ink',
  'bg-success-soft text-success-ink',
  'bg-warning-soft text-warning-ink',
  'bg-error-soft text-error-ink',
] as const;

export default async function PracticePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/practice');

  const [catalog, progress, usage] = await Promise.all([
    getCatalog(),
    getTopicProgress(user.id),
    getDailyUsage(user),
  ]);
  const locale = user.language;
  let toneIndex = 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">Mashq qilish</h1>
            <p className="mt-1 text-base text-muted-foreground">
              Fanni tanlang va mavzular boʻyicha 10 savollik testlarni yeching.
            </p>
          </div>
          <DailyUsagePill usage={usage} className="self-start sm:self-auto" />
        </div>

        <div className="mt-10 flex flex-col gap-12">
          {catalog.map((exam) => (
            <section key={exam.id} aria-labelledby={`exam-${exam.slug}`}>
              <div className="mb-4">
                <h2 id={`exam-${exam.slug}`} className="text-xl font-extrabold">
                  {localize(exam.title, locale)}
                </h2>
                {exam.description ? (
                  <p className="text-sm text-muted-foreground">
                    {localize(exam.description, locale)}
                  </p>
                ) : null}
              </div>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {exam.subjects.map((subject) => {
                  const tone = subjectTones[toneIndex++ % subjectTones.length];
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
                  const href = `/practice/${exam.slug}/${subject.slug}` as Route;
                  return (
                    <li key={subject.id}>
                      <Link
                        href={href}
                        className={cn(
                          'group flex h-full flex-col gap-4 rounded-card border border-border bg-card p-5 shadow-(--elev-sm)',
                          'transition-[border-color,box-shadow,translate] duration-150 ease-out hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-(--elev-md)',
                          'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                        )}
                      >
                        <div className="flex items-center gap-4">
                          <span
                            className={cn(
                              'grid size-14 shrink-0 place-items-center rounded-card',
                              tone,
                            )}
                          >
                            <SubjectIcon name={subject.icon} className="size-7" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-lg font-extrabold">
                              {localize(subject.title, locale)}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {subject.topics.length} mavzu · {formatNumber(questionCount)} savol
                            </p>
                          </div>
                          <ChevronRight
                            className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </div>
                        {stats.total > 0 ? (
                          <div className="mt-auto">
                            <div className="mb-1.5 flex justify-between text-xs font-semibold text-muted-foreground">
                              <span>Aniqlik</span>
                              <span className="tabular-nums">
                                {percent(stats.correct, stats.total)}%
                              </span>
                            </div>
                            <Progress
                              value={stats.correct}
                              max={stats.total}
                              tone="success"
                              className="h-2"
                              aria-label="Aniqlik"
                            />
                          </div>
                        ) : (
                          <p className="mt-auto text-sm font-semibold text-primary-ink">
                            Hali boshlanmagan
                          </p>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
