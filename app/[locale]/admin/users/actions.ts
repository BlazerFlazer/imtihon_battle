'use server';

import { revalidatePath } from 'next/cache';
import { getTranslations } from 'next-intl/server';
import { adminAction, AdminError, type ActionResult } from '@/lib/admin/guard';
import { db } from '@/lib/db';
import { extendProUntil } from '@/lib/shared/pricing';

async function target(id: string) {
  const user = await db.user.findUnique({ where: { id } });
  if (!user) throw new AdminError((await getTranslations('admin.errors'))('userMissing'));
  return user;
}

export async function grantPro(id: string, months: number): Promise<ActionResult> {
  return adminAction(async () => {
    const t = await getTranslations('admin');
    if (![1, 3, 12].includes(months)) throw new AdminError(t('errors.badTerm'));
    const user = await target(id);
    await db.user.update({
      where: { id },
      data: { proUntil: extendProUntil(user.proUntil, { months }) },
    });
    revalidatePath('/admin/users');
    return t('users.granted', { name: user.firstName, months });
  });
}

export async function revokePro(id: string): Promise<ActionResult> {
  return adminAction(async () => {
    const user = await target(id);
    await db.user.update({ where: { id }, data: { proUntil: null } });
    revalidatePath('/admin/users');
    return (await getTranslations('admin.users'))('revoked', { name: user.firstName });
  });
}

export async function setBanned(id: string, banned: boolean): Promise<ActionResult> {
  return adminAction(async (admin) => {
    const user = await target(id);
    const t = await getTranslations('admin');
    if (user.id === admin.id) throw new AdminError(t('errors.banSelf'));
    if (user.role === 'ADMIN') throw new AdminError(t('errors.banAdmin'));
    await db.user.update({ where: { id }, data: { isBanned: banned } });
    revalidatePath('/admin/users');
    return t(banned ? 'users.bannedDone' : 'users.unbannedDone', { name: user.firstName });
  });
}
