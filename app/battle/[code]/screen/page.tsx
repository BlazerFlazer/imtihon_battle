import type { Metadata } from 'next';
import { loadBattlePage } from '@/lib/battle/page';
import { battleRealtimeConfig } from '@/lib/battle/realtime';
import { battleShareLinks, qrMatrix } from '@/lib/battle/share';
import { formatBattleCode, isBattleCode } from '@/lib/shared/battle';
import { BattleScreen } from './_components/battle-screen';

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  return {
    title: isBattleCode(code) ? `Proyektor · ${formatBattleCode(code)}` : 'Proyektor',
    robots: { index: false },
  };
}

/** Projector mode: question, timer and leaderboard for a classroom screen, without answer buttons. */
export default async function BattleScreenPage({ params }: Props) {
  const { code } = await params;
  const { user, snapshot } = await loadBattlePage(code, `/battle/${code}/screen`);
  const share = battleShareLinks(code);
  return (
    <BattleScreen
      key={code}
      initial={snapshot}
      realtime={battleRealtimeConfig()}
      userId={user.id}
      locale={user.language}
      share={share}
      qr={qrMatrix(share.web)}
    />
  );
}
