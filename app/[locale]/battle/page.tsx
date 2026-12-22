import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { AppShell } from '@/components/app-shell';
import { ClientMessages } from '@/components/client-messages';
import { ArrowRight } from '@/components/icons';
import { PageHeader } from '@/components/paper/page-header';
import { getCurrentUser } from '@/lib/auth/session';
import { battleQuestionCounts, listActiveBattles } from '@/lib/battle/engine';
import { getCatalog } from '@/lib/practice/catalog';
import { formatBattleCode } from '@/lib/shared/battle';
import { localize } from '@/lib/shared/localized';
import { BattleBuilder } from './_components/battle-builder';
import { JoinByCode } from './_components/join-by-code';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('battle');
  return { title: t('metaTitle') };
}

export default async function BattleHomePage() {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/battle');
  const [catalog, active, counts] = await Promise.all([
    getCatalog(),
    listActiveBattles(user.id),
    battleQuestionCounts(),
  ]);
  const locale = await getLocale();
  const t = await getTranslations('battle');
  const tc = await getTranslations('common');
  const exams = catalog.map((exam) => ({
    id: exam.id,
    title: localize(exam.title, locale),
    subjects: exam.subjects.map((subject) => ({
      id: subject.id,
      title: localize(subject.title, locale),
      topics: subject.topics.map((topic) => ({
        id: topic.id,
        title: localize(topic.title, locale),
        available: counts.get(topic.id) ?? 0,
      })),
    })),
  }));

  return (
    <AppShell tone="dark">
      <PageHeader title={t('title')} note={t('tagline')} description={t('intro')} />

      {active.length > 0 ? (
        <section className="mt-10" aria-labelledby="active-battles">
          <h2 id="active-battles" className="title text-2xl">
            {t('active')}
          </h2>
          <ul className="mt-4 border-t-2 border-border-strong">
            {active.map((battle) => (
              <li key={battle.code}>
                <Link
                  href={`/battle/${battle.code}`}
                  className="group flex min-h-16 items-center gap-4 border-b border-border py-3 transition-colors duration-100 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  <span className="w-24 shrink-0 data text-lg text-lime">
                    {formatBattleCode(battle.code)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {localize(battle.subjectTitle, locale)}
                    </span>
                    <span className="flex flex-wrap gap-x-4 text-sm text-ink-soft">
                      <span>{battle.status === 'LOBBY' ? t('lobby') : t('running')}</span>
                      <span>{tc('playersN', { count: battle.playerCount })}</span>
                      {battle.isHost ? <span>{t('host')}</span> : null}
                    </span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 transition-transform duration-150 group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:items-start">
        <ClientMessages namespaces={['battle']}>
          <div className="lg:col-span-7">
            <BattleBuilder exams={exams} />
          </div>
          <div className="lg:col-span-5">
            <JoinByCode />
          </div>
        </ClientMessages>
      </div>
    </AppShell>
  );
}
