import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { OG, OG_SIZE, OgBody, OgFacts, OgText, OgTitle, ogImage } from '@/lib/og/arena';
import { battleDisplayName, formatBattleCode, isBattleCode } from '@/lib/shared/battle';
import { APP_NAME, asClientLocale } from '@/lib/shared/constants';
import { localize, type LocalizedText } from '@/lib/shared/localized';

export const alt = `${APP_NAME} battle`;
export const size = OG_SIZE;
export const contentType = 'image/png';

type Params = { locale: string; code: string };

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
    const meta = `${subject}, ${shownCode}`;
    return ogImage(
      <OgBody>
        <OgTitle size={80}>{title}</OgTitle>
        <OgText>{meta}</OgText>
        {/* The podium as a scoreboard: place, name, points on ruled rows; the winner in lime. */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: 'auto',
            marginBottom: 28,
            width: 720,
          }}
        >
          {rows.map((row) => (
            <div
              key={row.place}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                padding: '10px 0',
                borderTop: `2px solid ${OG.rule}`,
                color: row.place === 1 ? OG.lime : OG.white,
              }}
            >
              <span style={{ display: 'flex', width: 40, fontFamily: OG.mono, fontSize: 32 }}>
                {String(row.place)}
              </span>
              <span style={{ display: 'flex', flex: 1, fontSize: 34, fontWeight: 600 }}>
                {row.name}
              </span>
              <span style={{ display: 'flex', fontFamily: OG.mono, fontSize: 30 }}>
                {row.points}
              </span>
            </div>
          ))}
        </div>
      </OgBody>,
      [title, meta, ...rows.flatMap((row) => [String(row.place), row.name, row.points])],
    );
  }

  const title = battle?.status === 'IN_PROGRESS' ? t('battleLive') : t('battleRoom');
  const join = t('battleJoin');
  const waiting = battle
    ? t('battleWaiting', { players: tc('playersN', { count: battle._count.players }) })
    : '';
  return ogImage(
    <OgBody>
      <OgTitle size={72}>{title}</OgTitle>
      {subject ? <OgText>{subject}</OgText> : null}
      {/* The room code is the scoreboard number of this card. */}
      <span
        style={{
          display: 'flex',
          marginTop: 18,
          fontFamily: OG.mono,
          fontSize: 132,
          letterSpacing: 4,
          color: OG.lime,
        }}
      >
        {shownCode}
      </span>
      <OgFacts items={waiting ? [join, waiting] : [join]} />
    </OgBody>,
    [title, subject, shownCode, join, waiting],
  );
}
