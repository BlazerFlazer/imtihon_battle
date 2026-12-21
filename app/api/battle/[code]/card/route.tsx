import type { NextRequest } from 'next/server';
import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';
import { OG, OgBody, OgFacts, OgText, OgTitle, ogImage } from '@/lib/og/arena';
import { battleDisplayName, formatBattleCode } from '@/lib/shared/battle';
import { asClientLocale } from '@/lib/shared/constants';
import { localize, type LocalizedText } from '@/lib/shared/localized';
import { currentStreak } from '@/lib/shared/progression';
import { cuidSchema } from '@/lib/shared/schemas';

/**
 * One player's result card in a finished battle (the "Rasmni saqlash" picture): name, place,
 * points, correct answers and streak. Public by code and player id, like the battle's own link
 * preview, so Telegram can download it; never questions or answers.
 */
export async function GET(request: NextRequest, context: BattleRouteContext) {
  const code = await battleCodeParam(context).catch(() => null);
  const userId = cuidSchema.safeParse(request.nextUrl.searchParams.get('u'));
  const locale = asClientLocale(request.nextUrl.searchParams.get('locale') ?? 'uz');
  if (!code || !userId.success) return new Response('Not found', { status: 404 });

  const battle = await db.battle.findUnique({
    where: { code },
    select: {
      status: true,
      questionCount: true,
      subject: { select: { title: true } },
      _count: { select: { players: true } },
      players: {
        where: { userId: userId.data },
        select: {
          rank: true,
          score: true,
          correctCount: true,
          user: {
            select: {
              firstName: true,
              lastName: true,
              streak: true,
              lastActiveDate: true,
              lastFreezeWeek: true,
            },
          },
        },
      },
    },
  });
  const player = battle?.players[0];
  if (!battle || battle.status !== 'FINISHED' || !player) {
    return new Response('Not found', { status: 404 });
  }

  const t = await getTranslations({ locale, namespace: 'og' });
  const tc = await getTranslations({ locale, namespace: 'common' });
  const name = battleDisplayName(player.user.firstName, player.user.lastName);
  const subject = localize(battle.subject.title as LocalizedText, locale);
  const streak = currentStreak(
    player.user.streak,
    player.user.lastActiveDate,
    undefined,
    player.user.lastFreezeWeek,
  );
  const place = t('cardPlace', { rank: player.rank ?? battle._count.players });
  const meta = `${subject}, ${formatBattleCode(code)}`;
  const facts = [
    tc('points', { count: player.score }),
    t('cardCorrect', { correct: player.correctCount, total: battle.questionCount }),
    t('cardPlayers', { count: battle._count.players }),
    ...(streak > 0 ? [t('cardStreak', { count: streak })] : []),
  ];
  const image = await ogImage(
    <OgBody>
      <OgTitle size={64}>{name}</OgTitle>
      <OgText>{meta}</OgText>
      {/* The place is the scoreboard number of the card. */}
      <span
        style={{
          display: 'flex',
          marginTop: 20,
          fontFamily: OG.display,
          fontWeight: 800,
          fontSize: 150,
          lineHeight: 0.9,
          textTransform: 'uppercase',
          color: OG.lime,
        }}
      >
        {place}
      </span>
      <OgFacts items={facts} />
    </OgBody>,
    [name, meta, place, ...facts],
  );
  image.headers.set('Cache-Control', 'public, max-age=300');
  if (request.nextUrl.searchParams.has('download')) {
    image.headers.set('Content-Disposition', `attachment; filename="imtihon-battle-${code}.png"`);
  }
  return image;
}
