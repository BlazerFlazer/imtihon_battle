import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { findInviter } from '@/lib/friends/service';
import { OG_COLORS } from '@/lib/og/brand-mark';
import { OG_SIZE, OgBody, OgChip, ogImage } from '@/lib/og/sheet';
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
          tc('streakDays', { count: currentStreak(stats.streak, stats.lastActiveDate) }),
          t('badgesN', { count: stats._count.badges }),
        ]
      : [];
  const initial = name.charAt(0).toUpperCase();

  return ogImage(
    <OgBody>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 128,
            height: 128,
            borderRadius: 64,
            border: `4px solid ${OG_COLORS.ink}`,
            background: OG_COLORS.marker,
            boxShadow: `5px 5px 0 ${OG_COLORS.ink}`,
            fontFamily: 'Unbounded',
            fontSize: 60,
          }}
        >
          {initial}
        </span>
        <span
          style={{
            display: 'flex',
            fontFamily: 'Unbounded',
            fontSize: 46,
            lineHeight: 1.15,
            letterSpacing: -1,
            maxWidth: 780,
          }}
        >
          {title}
        </span>
      </div>
      <span style={{ display: 'flex', marginTop: 24, fontSize: 28, color: OG_COLORS.inkSoft }}>
        {text}
      </span>
      <div
        style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 'auto', marginBottom: 22 }}
      >
        {chips.map((chip) => (
          <OgChip key={chip}>{chip}</OgChip>
        ))}
      </div>
    </OgBody>,
    [title, text, initial, ...chips],
  );
}
