'use server';

import { revalidatePath } from 'next/cache';
import { getTranslations } from 'next-intl/server';
import { adminAction, AdminError, type ActionResult } from '@/lib/admin/guard';
import { checkImportRows, type ImportCheck } from '@/lib/admin/import';
import type { ImportRow } from '@/lib/admin/import-format';
import { upsertImported } from '@/lib/admin/questions';

export async function previewImport(
  rows: ImportRow[],
): Promise<ActionResult & { checks?: Omit<ImportCheck, 'data'>[] }> {
  let checks: Omit<ImportCheck, 'data'>[] = [];
  const result = await adminAction(async () => {
    checks = (await checkImportRows(rows)).map(({ data: _data, ...rest }) => rest);
  });
  return result.ok ? { ...result, checks } : result;
}

/** Re-validates on the server (the preview is not trusted) and imports only if every row is valid. */
export async function commitImport(rows: ImportRow[]): Promise<ActionResult> {
  return adminAction(async () => {
    const checks = await checkImportRows(rows);
    const t = await getTranslations('admin');
    const bad = checks.filter((check) => !check.ok);
    if (bad.length > 0) throw new AdminError(t('errors.importHasErrors', { count: bad.length }));
    const { created, updated } = await upsertImported(
      checks.flatMap((check) => (check.data ? [check.data] : [])),
    );
    revalidatePath('/admin/questions');
    return t('import.result', { created, updated });
  });
}
