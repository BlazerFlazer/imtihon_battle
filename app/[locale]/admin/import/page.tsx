import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { topicOptions } from '@/lib/admin/questions';
import { ImportWizard } from './_components/import-wizard';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.import');
  return { title: t('metaTitle') };
}
export const dynamic = 'force-dynamic';

export default async function AdminImportPage() {
  const topics = await topicOptions(await getLocale());
  const t = await getTranslations('admin.import');
  return (
    <>
      <h1 className="title text-[2.5rem] text-balance sm:text-4xl">{t('heading')}</h1>
      <p className="mt-1 max-w-prose text-ink-soft">{t('intro')}</p>
      <ImportWizard
        topicPaths={topics.map((topic) => ({ path: topic.path, label: topic.label }))}
      />
    </>
  );
}
