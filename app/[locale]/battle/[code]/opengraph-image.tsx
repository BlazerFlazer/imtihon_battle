import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { OG_COLORS } from '@/lib/og/brand-mark';
import { OG_SIZE, OgBody, OgChip, ogImage } from '@/lib/og/sheet';
import { battleDisplayName, formatBattleCode, isBattleCode } from '@/lib/shared/battle';
import { APP_NAME, asClientLocale } from '@/lib/shared/constants';
import { localize, type LocalizedText } from '@/lib/shared/localized';

export const alt = `${APP_NAME} battle`;
export const size = OG_SIZE;
export const contentType = 'image/png';

type Params = { locale: string; code: string };

const PLACE_COLORS = [OG_COLORS.marker, '#dfe3ee', '#f1c9a5'];

/**
 * Link preview of a battle room: the podium once it's finished, otherwise the room code to join.
 * Only names and scores are shown, never questions or answers.
 */
export default async function Image({ params }: { params: Promise<Params> | Params }) {
  const { locale: raw, code } = await params;
  const locale = asClientLocale(raw);
  const t = await getTranslations({ locale, namespace: 'og' });
  const tc = await getTranslations({ locale, namespace: 'common' });
  const battle = isBattleCode(code)
    ? await db.battle.findUnique({
        where: { code },
        select: {
          status: true,
          subject: { select: { title: true } },
          _count: { select: { players: true } },
          players: {
            orderBy: [{ score: 'desc' }, { joinedAt: 'asc' }],
            take: 3,
            select: { score: true, user: { select: { firstName: true, lastName: true } } },
          },
        },
      })
    : null;

  const shownCode = isBattleCode(code) ? formatBattleCode(code) : '';
  const subject = battle ? localize(battle.subject.title as LocalizedText, locale) : '';

  if (battle?.status === 'FINISHED' && battle.players.length > 0) {
    const rows = battle.players.map((player, index) => ({
      place: index + 1,
      name: battleDisplayName(player.user.firstName, player.user.lastName),
      points: tc('points', { count: player.score }),
    }));
    const title = t('battleResults');
    return ogImage(
      <OgBody>
        <span style={{ display: 'flex', fontFamily: 'Unbounded', fontSize: 52, letterSpacing: -1 }}>
          {title}
        </span>
        <span style={{ display: 'flex', marginTop: 10, fontSize: 28, color: OG_COLORS.inkSoft }}>
          {`${subject} · ${shownCode}`}
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 30 }}>
          {rows.map((row) => (
            <div key={row.place} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 58,
                  height: 58,
                  borderRadius: 29,
                  border: `3px solid ${OG_COLORS.ink}`,
                  background: PLACE_COLORS[row.place - 1],
                  fontFamily: 'Unbounded',
                  fontSize: 28,
                }}
              >
                {String(row.place)}
              </span>
              <span style={{ display: 'flex', fontSize: 36, fontWeight: 800, flex: 1 }}>
                {row.name}
              </span>
              <span
                style={{ display: 'flex', fontSize: 32, fontWeight: 800, color: OG_COLORS.pen }}
              >
                {row.points}
              </span>
            </div>
          ))}
        </div>
      </OgBody>,
      [title, subject, shownCode, ...rows.flatMap((row) => [row.name, row.points])],
    );
  }

  const title = battle?.status === 'IN_PROGRESS' ? t('battleLive') : t('battleRoom');
  const join = t('battleJoin');
  const waiting = battle
    ? t('battleWaiting', { players: tc('playersN', { count: battle._count.players }) })
    : '';
  return ogImage(
    <OgBody>
      <span style={{ display: 'flex', fontFamily: 'Unbounded', fontSize: 52, letterSpacing: -1 }}>
        {title}
      </span>
      {subject ? (
        <span style={{ display: 'flex', marginTop: 10, fontSize: 30, color: OG_COLORS.inkSoft }}>
          {subject}
        </span>
      ) : null}
      <span
        style={{
          display: 'flex',
          marginTop: 26,
          fontFamily: 'Unbounded',
          fontSize: 120,
          letterSpacing: 6,
          color: OG_COLORS.pen,
        }}
      >
        {shownCode}
      </span>
      <div style={{ display: 'flex', gap: 18, marginTop: 'auto', marginBottom: 22 }}>
        <OgChip>{join}</OgChip>
        {waiting ? <OgChip>{waiting}</OgChip> : null}
      </div>
    </OgBody>,
    [title, subject, shownCode, join, waiting],
  );
}
