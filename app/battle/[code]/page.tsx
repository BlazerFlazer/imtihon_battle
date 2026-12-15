import type { Metadata } from 'next';
import { loadBattlePage } from '@/lib/battle/page';
import { battleRealtimeConfig } from '@/lib/battle/realtime';
import { battleShareLinks, qrMatrix } from '@/lib/battle/share';
import { formatBattleCode, isBattleCode } from '@/lib/shared/battle';
import { BattleRoom } from './_components/battle-room';

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  return {
    title: isBattleCode(code) ? `Battle ${formatBattleCode(code)}` : 'Battle',
    robots: { index: false },
  };
}

export default async function BattlePage({ params }: Props) {
  const { code } = await params;
  const { user, snapshot } = await loadBattlePage(code, `/battle/${code}`);
  const share = battleShareLinks(code);
  return (
    <BattleRoom
      key={code}
      initial={snapshot}
      realtime={battleRealtimeConfig()}
      userId={user.id}
      locale={user.language}
      share={share}
      qr={qrMatrix(share.web)}
      appUrl={new URL(share.web).origin}
    />
  );
}
