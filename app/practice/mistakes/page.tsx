import { Check, Crown, Lock, Target, TriangleAlert } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { accuracyTone, percent } from '@/components/practice/accuracy';
import { AppShell } from '@/components/app-shell';
import { PageHeader } from '@/components/paper/page-header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { db } from '@/lib/db';
import { getWeakTopics } from '@/lib/practice/mistakes';
import { PRO_HREF } from '@/lib/routes';
import {
  PRACTICE_RESUME_HOURS,
  WEAK_TOPIC_ACCURACY_THRESHOLD,
  WEAK_TOPIC_MIN_ANSWERS,
} from '@/lib/shared/constants';
import { formatDayUz } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { StartMistakes } from './_components/start-mistakes';

export const metadata: Metadata = { title: 'Xatolar ustida ishlash' };

const rules = [
  `Aniqlik ${Math.round(WEAK_TOPIC_ACCURACY_THRESHOLD * 100)}% dan past`,
  `Kamida ${WEAK_TOPIC_MIN_ANSWERS} ta javob`,
  'Eng yangi xatolar birinchi',
] as const;

export default async function MistakesPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/practice/mistakes' as Route);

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
  const locale = user.language;

  return (
    <AppShell>
      <div className="max-w-3xl">
        <PageHeader
          title="Xatolar ustida ishlash"
          note="xatolar — eng yaxshi oʻqituvchi"
          description="Har bir mavzu boʻyicha xatolaringiz hisoblanadi va eng zaif mavzulardan shaxsiy test tuziladi."
        />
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
            title="Hozircha zaif mavzular yoʻq"
            note="xatosiz varaq — zoʻr!"
            description={`Mavzu zaif hisoblanishi uchun unda kamida ${WEAK_TOPIC_MIN_ANSWERS} ta javob boʻlishi kerak. Koʻproq test yeching — tizim xatolaringizni oʻzi topadi.`}
            action={
              <Button asChild>
                <Link href="/practice">Mashq qilish</Link>
              </Button>
            }
          />
        ) : (
          <>
            {isPro ? (
              <section className="mt-8 flex flex-col gap-4 rounded-card border-2 border-edge bg-card bg-grid p-5 shadow-(--elev-sticker) sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg">Shaxsiy test tayyor</h2>
                  <p className="text-sm text-ink-soft">
                    10 ta savol eng zaif {Math.min(5, topics.length)} ta mavzudan: avval xato
                    qilganlaringiz, keyin yangilari.
                  </p>
                </div>
                <StartMistakes resumable={unfinished !== null} />
              </section>
            ) : (
              <section className="mt-8 overflow-hidden rounded-card border-2 border-edge bg-card shadow-(--elev-sticker)">
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="grid size-11 shrink-0 -rotate-6 place-items-center rounded-full border-2 border-edge fill-grain text-pro-foreground [--fill:var(--iridescent)]">
                      <Lock className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-lg">Shaxsiy test — PRO imkoniyati</h2>
                      <p className="text-sm text-ink-soft">
                        Zaif mavzularingiz quyida. PRO bilan ulardan avtomatik test tuziladi.
                      </p>
                    </div>
                  </div>
                  <Button asChild variant="pro" size="lg" leftIcon={<Crown />}>
                    <Link href={PRO_HREF}>PRO bilan ochish</Link>
                  </Button>
                </div>
              </section>
            )}

            <h2 className="mt-8 text-lg">Zaif mavzular</h2>
            {/* Weakest first, numbered in red in the margin of one ruled sheet. */}
            <ol className="mt-3 rounded-card border border-border bg-card bg-margin shadow-md">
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
                        {localize(topic.subjectTitle, locale)} · {topic.total} javob
                        {topic.lastWrongAt
                          ? ` · oxirgi xato ${formatDayUz(topic.lastWrongAt)}`
                          : ''}
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        <Progress
                          value={topic.correct}
                          max={topic.total}
                          tone="warning"
                          className="h-2 max-w-56"
                          aria-label={`${localize(topic.title, locale)}: aniqlik`}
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
                      <Link href={`/practice/${topic.examSlug}/${topic.subjectSlug}` as Route}>
                        Mavzuga oʻtish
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
