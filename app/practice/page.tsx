import { ChevronRight } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { DailyUsagePill } from '@/components/practice/daily-usage-pill';
import { SubjectIcon } from '@/components/practice/subject-icon';
import { AppShell } from '@/components/app-shell';
import { PageHeader } from '@/components/paper/page-header';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import { getCatalog, getTopicProgress } from '@/lib/practice/catalog';
import { getDailyUsage } from '@/lib/practice/usage';
import { formatNumber } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { percent } from '@/components/practice/accuracy';

export const metadata: Metadata = { title: 'Mashq qilish' };

// Each subject is an exercise book: a coloured spine and a matching icon label.
const subjectTones = [
  { spine: 'bg-pen', icon: 'bg-primary-soft text-primary-ink' },
  { spine: 'bg-ok', icon: 'bg-success-soft text-success-ink' },
  { spine: 'bg-marker', icon: 'bg-warning-soft text-warning-ink' },
  { spine: 'bg-check', icon: 'bg-error-soft text-error-ink' },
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
    <AppShell>
      <PageHeader
        title="Mashq qilish"
        note="fanni tanlang — har mavzuda 10 savollik test"
        actions={<DailyUsagePill usage={usage} />}
      />

      <div className="mt-10 flex flex-col gap-12">
        {catalog.map((exam) => (
          <section key={exam.id} aria-labelledby={`exam-${exam.slug}`}>
            <div className="mb-4">
              <h2 id={`exam-${exam.slug}`} className="text-xl">
                {localize(exam.title, locale)}
              </h2>
              {exam.description ? (
                <p className="mt-1 text-sm text-ink-soft">{localize(exam.description, locale)}</p>
              ) : null}
            </div>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {exam.subjects.map((subject) => {
                const tone = subjectTones[toneIndex++ % subjectTones.length] ?? subjectTones[0];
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
                        'group relative flex h-full flex-col gap-4 overflow-hidden rounded-[6px] border-2 border-edge bg-card p-5 pl-8 shadow-(--elev-sticker)',
                        'transition-[box-shadow,translate] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[4px_6px_0_var(--edge)]',
                        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                      )}
                    >
                      {/* Book spine with a row of stitches. */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute inset-y-0 left-0 w-4 border-r-2 border-edge',
                          tone.spine,
                        )}
                      >
                        <span className="absolute inset-y-2 left-1/2 border-l-2 border-dashed border-white/70" />
                      </span>
                      <div className="flex items-center gap-4">
                        <span
                          className={cn(
                            'grid size-14 shrink-0 place-items-center rounded-[6px] border-[1.5px] border-edge',
                            tone.icon,
                          )}
                        >
                          <SubjectIcon name={subject.icon} className="size-7" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-lg">{localize(subject.title, locale)}</h3>
                          <p className="text-sm text-ink-soft">
                            {subject.topics.length} mavzu · {formatNumber(questionCount)} savol
                          </p>
                        </div>
                        <ChevronRight
                          className="size-5 text-ink-soft transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </div>
                      {stats.total > 0 ? (
                        <div className="mt-auto">
                          <div className="mb-1.5 flex items-baseline justify-between text-ink-soft">
                            <span className="font-hand text-lg leading-none">aniqlik</span>
                            <span className="text-xs font-bold tabular-nums">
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
                        <p className="mt-auto font-hand text-lg leading-none text-primary-ink">
                          hali boshlanmagan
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
    </AppShell>
  );
}
