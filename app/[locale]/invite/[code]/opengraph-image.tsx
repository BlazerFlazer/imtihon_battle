import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { findInviter } from '@/lib/friends/service';
import { OG, OG_SIZE, OgBody, OgFacts, OgText, OgTitle, ogImage } from '@/lib/og/arena';
import { APP_NAME, asClientLocale } from '@/lib/shared/constants';
import { formatNumber } from '@/lib/shared/format';
import { currentStreak } from '@/lib/shared/progression';

export const alt = APP_NAME;
export const size = OG_SIZE;
export const contentType = 'image/png';

type Params = { locale: string; code: string };

/**
 * The profile card behind an invite link: the inviter's name, level, XP, streak and badges (what
 * the leaderboard already shows publicly). Profiles themselves are private pages.
 */
export default async function Image({ params }: { params: Promise<Params> | Params }) {
  const { locale: raw, code } = await params;
  const locale = asClientLocale(raw);
  const t = await getTranslations({ locale, namespace: 'og' });
  const tc = await getTranslations({ locale, namespace: 'common' });
  const inviter = await findInviter(code.toLowerCase());
  const stats = inviter
    ? await db.user.findUnique({
        where: { id: inviter.userId },
        select: {
          xp: true,
          streak: true,
          lastActiveDate: true,
          lastFreezeWeek: true,
          _count: { select: { badges: true } },
        },
      })
    : null;

  const name = inviter?.name ?? APP_NAME;
  const title = inviter ? t('inviteTitle', { name }) : t('homeTitle');
  const text = t('inviteText');
  const chips =
    inviter && stats
      ? [
          tc('levelN', { level: inviter.level }),
          `${formatNumber(stats.xp, locale)} XP`,
          tc('streakDays', {
            count: currentStreak(
              stats.streak,
              stats.lastActiveDate,
              undefined,
              stats.lastFreezeWeek,
            ),
          }),
          t('badgesN', { count: stats._count.badges }),
        ]
      : [];
  const initial = name.charAt(0).toUpperCase();
  return ogImage(
    <OgBody>
      <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 120,
            height: 120,
            flexShrink: 0,
            borderRadius: 60,
            background: OG.lime,
            color: OG.ink,
            fontFamily: OG.display,
            fontWeight: 800,
            fontSize: 64,
          }}
        >
          {initial}
        </span>
        <OgTitle size={68}>{title}</OgTitle>
      </div>
      <OgText>{text}</OgText>
      <OgFacts items={chips} />
    </OgBody>,
    [title, text, initial, ...chips],
  );
}
