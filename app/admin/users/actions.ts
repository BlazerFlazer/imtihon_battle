'use server';

import { revalidatePath } from 'next/cache';
import { adminAction, AdminError, type ActionResult } from '@/lib/admin/guard';
import { db } from '@/lib/db';
import { extendProUntil } from '@/lib/shared/pricing';

async function target(id: string) {
  const user = await db.user.findUnique({ where: { id } });
  if (!user) throw new AdminError('Foydalanuvchi topilmadi.');
  return user;
}

export async function grantPro(id: string, months: number): Promise<ActionResult> {
  return adminAction(async () => {
    if (![1, 3, 12].includes(months)) throw new AdminError('Muddat: 1, 3 yoki 12 oy.');
    const user = await target(id);
    await db.user.update({
      where: { id },
      data: { proUntil: extendProUntil(user.proUntil, { months }) },
    });
    revalidatePath('/admin/users');
    return `${user.firstName}: PRO +${months} oy`;
  });
}

export async function revokePro(id: string): Promise<ActionResult> {
  return adminAction(async () => {
    const user = await target(id);
    await db.user.update({ where: { id }, data: { proUntil: null } });
    revalidatePath('/admin/users');
    return `${user.firstName}: PRO oʻchirildi`;
  });
}

export async function setBanned(id: string, banned: boolean): Promise<ActionResult> {
  return adminAction(async (admin) => {
    const user = await target(id);
    if (user.id === admin.id) throw new AdminError('Oʻzingizni bloklay olmaysiz.');
    if (user.role === 'ADMIN') throw new AdminError('Administratorni bloklab boʻlmaydi.');
    await db.user.update({ where: { id }, data: { isBanned: banned } });
    revalidatePath('/admin/users');
    return banned ? `${user.firstName} bloklandi` : `${user.firstName} blokdan chiqarildi`;
  });
}
