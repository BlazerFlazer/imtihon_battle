'use server';

import { revalidatePath } from 'next/cache';
import { getTranslations } from 'next-intl/server';
import { adminAction, type ActionResult } from '@/lib/admin/guard';
import { db } from '@/lib/db';

export async function closeReport(
  id: string,
  status: 'RESOLVED' | 'DISMISSED',
): Promise<ActionResult> {
  return adminAction(async () => {
    await db.questionReport.update({ where: { id }, data: { status, resolvedAt: new Date() } });
    revalidatePath('/admin/reports');
    const t = await getTranslations('admin.reports');
    return status === 'RESOLVED' ? t('resolve') : t('dismissed');
  });
}
