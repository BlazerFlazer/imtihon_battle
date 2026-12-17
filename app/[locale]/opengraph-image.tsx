import { getTranslations } from 'next-intl/server';
import { OG_COLORS } from '@/lib/og/brand-mark';
import { OG_SIZE, OgBody, OgChip, ogImage } from '@/lib/og/sheet';
import { APP_NAME, asClientLocale } from '@/lib/shared/constants';

export const alt = APP_NAME;
export const size = OG_SIZE;
export const contentType = 'image/png';

type Params = { locale: string };

/** Link preview of the landing page, one per language. */
export default async function Image({ params }: { params: Promise<Params> | Params }) {
  const locale = asClientLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'og' });
  const description = (await getTranslations({ locale, namespace: 'landing' }))('metaDescription');
  const chips = [t('chipTests'), t('chipBattles'), t('chipLeaderboard')];
  const title = t('homeTitle');
  return ogImage(
    <OgBody>
      <span
        style={{
          display: 'flex',
          fontFamily: 'Unbounded',
          fontSize: 56,
          lineHeight: 1.12,
          letterSpacing: -1.5,
          maxWidth: 1000,
        }}
      >
        {title}
      </span>
      <span
        style={{
          display: 'flex',
          marginTop: 22,
          fontSize: 28,
          lineHeight: 1.4,
          color: OG_COLORS.inkSoft,
          maxWidth: 860,
        }}
      >
        {description}
      </span>
      <div style={{ display: 'flex', gap: 18, marginTop: 'auto', marginBottom: 26 }}>
        {chips.map((chip) => (
          <OgChip key={chip}>{chip}</OgChip>
        ))}
      </div>
    </OgBody>,
    [title, description, ...chips],
  );
}
