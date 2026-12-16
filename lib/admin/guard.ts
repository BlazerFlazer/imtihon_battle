import 'server-only';
import type { Route } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import type { User } from '@/lib/db';

/** Admin pages: the role is always read from the database, never trusted from the token. */
export async function requireAdminPage(path = '/admin'): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${path}` as Route);
  if (user.role !== 'ADMIN') notFound();
  return user;
}

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

/**
 * Server Actions of the admin panel. Next checks the Origin header of every action call; this
 * adds the admin check and turns thrown errors into a message for the form.
 */
export async function adminAction(
  run: (admin: User) => Promise<string | void>,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return { ok: false, error: 'Faqat administrator uchun.' };
  try {
    const message = await run(user);
    return message ? { ok: true, message } : { ok: true };
  } catch (error) {
    if (error instanceof AdminError) return { ok: false, error: error.message };
    console.error('[admin] action failed', error);
    return { ok: false, error: 'Kutilmagan xatolik. Qayta urinib koʻring.' };
  }
}

/** A message meant for the admin (validation and the like). */
export class AdminError extends Error {}
