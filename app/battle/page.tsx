import { ArrowRight, Crown, Radio } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { getCurrentUser } from '@/lib/auth/session';
import { listActiveBattles } from '@/lib/battle/engine';
import { getCatalog } from '@/lib/practice/catalog';
import { formatBattleCode } from '@/lib/shared/battle';
import { localize } from '@/lib/shared/localized';
import { CreateBattleForm } from './_components/create-battle-form';
import { JoinByCode } from './_components/join-by-code';

export const metadata: Metadata = { title: 'Battle' };

export default async function BattleHomePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/battle' as Route);
  const [catalog, active] = await Promise.all([getCatalog(), listActiveBattles(user.id)]);
  const locale = user.language;
  const exams = catalog.map((exam) => ({
    id: exam.id,
    title: localize(exam.title, locale),
    subjects: exam.subjects.map((subject) => ({
      id: subject.id,
      title: localize(subject.title, locale),
      topics: subject.topics.map((topic) => ({
        id: topic.id,
        title: localize(topic.title, locale),
      })),
    })),
  }));

  return (
    <AppShell>
      <h1 className="text-2xl font-extrabold text-balance sm:text-3xl">Jonli battle</h1>
      <p className="mt-1 max-w-prose text-base text-muted-foreground">
        Sinfdoshlar bilan bir vaqtda bir xil savollarga javob bering: kim tezroq va aniqroq boʻlsa,
        oʻsha yutadi. Battlelar kunlik savol limitini sarflamaydi.
      </p>

      {active.length > 0 ? (
        <section className="mt-6" aria-labelledby="active-battles">
          <h2 id="active-battles" className="text-lg font-extrabold">
            Davom etayotgan battlelar
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {active.map((battle) => (
              <li key={battle.code}>
                <Link
                  href={`/battle/${battle.code}` as Route}
                  className="flex min-h-16 items-center gap-3 rounded-card border-2 border-primary/30 bg-primary-soft/40 px-4 transition-colors hover:border-primary/60 focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  <Radio className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">
                      {localize(battle.subjectTitle, locale)}{' '}
                      <span className="text-muted-foreground tabular-nums">
                        {formatBattleCode(battle.code)}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      {battle.isHost ? (
                        <Crown className="size-3.5 text-pro-to" aria-hidden="true" />
                      ) : null}
                      {battle.status === 'LOBBY' ? 'Kutish xonasi' : 'Oʻyin ketmoqda'} ·{' '}
                      {battle.playerCount} ta oʻyinchi
                    </span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 text-primary-ink" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-[3fr_2fr] lg:items-start">
        <CreateBattleForm exams={exams} />
        <JoinByCode />
      </div>
    </AppShell>
  );
}
