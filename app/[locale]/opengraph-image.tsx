import { getTranslations } from 'next-intl/server';
import { OG_SIZE, OgBody, OgFacts, OgTitle, ogImage } from '@/lib/og/arena';
import { APP_NAME, asClientLocale } from '@/lib/shared/constants';

export const alt = APP_NAME;
export const size = OG_SIZE;
export const contentType = 'image/png';

type Params = { locale: string };

/** Link preview of the landing page, one per language. */
export default async function Image({ params }: { params: Promise<Params> | Params }) {
  const locale = asClientLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'og' });
  const facts = [t('chipTests'), t('chipBattles'), t('chipLeaderboard')];
  const title = t('homeTitle');
  return ogImage(
    <OgBody>
      <OgTitle size={92}>{title}</OgTitle>
      <OgFacts items={facts} />
    </OgBody>,
    [title, ...facts],
  );
}
