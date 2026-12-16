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
      {/* Battles get the heat map: the one place on the site that runs hot. */}
      <header className="relative animate-thermal overflow-hidden rounded-card border-2 border-edge bg-thermal p-5 shadow-(--elev-sticker) sm:p-7">
        <h1 className="font-display text-[1.75rem] leading-[1.15] text-balance sm:text-[2.25rem]">
          Jonli battle
        </h1>
        <p className="mt-1 font-hand text-[1.4rem] leading-tight">
          kim tezroq va aniqroq — oʻsha yutadi
        </p>
        <p className="mt-3 max-w-prose text-base font-medium">
          Sinfdoshlar bilan bir vaqtda bir xil savollarga javob bering. Battlelar kunlik savol
          limitini sarflamaydi.
        </p>
      </header>

      {active.length > 0 ? (
        <section className="mt-6" aria-labelledby="active-battles">
          <h2 id="active-battles" className="text-lg">
            Davom etayotgan battlelar
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {active.map((battle) => (
              <li key={battle.code}>
                <Link
                  href={`/battle/${battle.code}` as Route}
                  className="flex min-h-16 items-center gap-3 rounded-card border-2 border-edge bg-card px-4 shadow-(--elev-sticker) transition-[translate,box-shadow] hover:-translate-y-0.5 hover:shadow-[4px_6px_0_var(--edge)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  {/* On air: the red recording light. */}
                  <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-error-soft">
                    <Radio className="size-4 text-error-ink" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">
                      {localize(battle.subjectTitle, locale)}{' '}
                      <span className="font-display text-sm text-ink-soft tabular-nums">
                        {formatBattleCode(battle.code)}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5 text-sm text-ink-soft">
                      {battle.isHost ? (
                        <Crown className="size-3.5 text-warning-ink" aria-label="Host" />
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
