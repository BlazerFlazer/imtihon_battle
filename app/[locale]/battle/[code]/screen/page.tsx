import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { ClientMessages } from '@/components/client-messages';
import { loadBattlePage } from '@/lib/battle/page';
import { battleRealtimeConfig } from '@/lib/battle/realtime';
import { battleShareLinks, qrMatrix } from '@/lib/battle/share';
import { formatBattleCode, isBattleCode } from '@/lib/shared/battle';
import { BattleScreen } from './_components/battle-screen';

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const t = await getTranslations('battle');
  return {
    title: isBattleCode(code) ? t('screenTitle', { code: formatBattleCode(code) }) : t('metaTitle'),
    robots: { index: false },
  };
}

/** Projector mode: question, timer and leaderboard for a classroom screen, without answer buttons. */
export default async function BattleScreenPage({ params }: Props) {
  const { code } = await params;
  const { user, snapshot } = await loadBattlePage(code, `/battle/${code}/screen`);
  const locale = await getLocale();
  const share = battleShareLinks(code, locale);
  return (
    <ClientMessages namespaces={['battle']}>
      <BattleScreen
        key={code}
        initial={snapshot}
        realtime={battleRealtimeConfig()}
        userId={user.id}
        locale={locale}
        share={share}
        qr={qrMatrix(share.web)}
      />
    </ClientMessages>
  );
}
