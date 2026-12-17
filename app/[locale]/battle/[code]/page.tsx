import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { ClientMessages } from '@/components/client-messages';
import { loadBattlePage } from '@/lib/battle/page';
import { battleRealtimeConfig } from '@/lib/battle/realtime';
import { battleShareLinks, qrMatrix } from '@/lib/battle/share';
import { formatBattleCode, isBattleCode } from '@/lib/shared/battle';
import { BattleRoom } from './_components/battle-room';

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const t = await getTranslations('battle');
  return {
    title: isBattleCode(code) ? t('roomTitle', { code: formatBattleCode(code) }) : t('metaTitle'),
    robots: { index: false },
  };
}

export default async function BattlePage({ params }: Props) {
  const { code } = await params;
  const { user, snapshot } = await loadBattlePage(code, `/battle/${code}`);
  const locale = await getLocale();
  const share = battleShareLinks(code, locale);
  return (
    <ClientMessages namespaces={['battle']}>
      <BattleRoom
        key={code}
        initial={snapshot}
        realtime={battleRealtimeConfig()}
        userId={user.id}
        locale={locale}
        share={share}
        qr={qrMatrix(share.web)}
        appUrl={new URL(share.web).origin}
      />
    </ClientMessages>
  );
}
