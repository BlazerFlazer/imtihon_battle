import type { Metadata } from 'next';
import { topicOptions } from '@/lib/admin/questions';
import { ImportWizard } from './_components/import-wizard';

export const metadata: Metadata = { title: 'Import' };
export const dynamic = 'force-dynamic';

export default async function AdminImportPage() {
  const topics = await topicOptions();
  return (
    <>
      <h1 className="text-2xl font-extrabold sm:text-3xl">Savollarni import qilish</h1>
      <p className="mt-1 max-w-prose text-muted-foreground">
        CSV yoki Excel (.xlsx) fayl yuklang. Avval har bir qator tekshiriladi, xatosiz boʻlsa bitta
        tugma bilan import qilinadi. Bir xil external_id qayta yuklansa, savol yangilanadi.
      </p>
      <ImportWizard
        topicPaths={topics.map((topic) => ({ path: topic.path, label: topic.label }))}
      />
    </>
  );
}
