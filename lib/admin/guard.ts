import 'server-only';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { redirectTo } from '@/lib/i18n/server';
import { getCurrentUser } from '@/lib/auth/session';
import type { User } from '@/lib/db';
import type { ValidationKey } from './schemas';

/** Admin pages: the role is always read from the database, never trusted from the token. */
export async function requireAdminPage(path = '/admin'): Promise<User> {
  const user = await getCurrentUser();
  if (!user) return redirectTo(`/login?next=${path}`);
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
  const t = await getTranslations('admin.errors');
  if (!user || user.role !== 'ADMIN') return { ok: false, error: t('adminOnly') };
  try {
    const message = await run(user);
    return message ? { ok: true, message } : { ok: true };
  } catch (error) {
    if (error instanceof AdminError) return { ok: false, error: error.message };
    console.error('[admin] action failed', error);
    return { ok: false, error: t('unexpected') };
  }
}

/** Translator for zodMessage: validation keys plus the generic "invalid data". */
export async function validationTranslator() {
  const t = await getTranslations('admin');
  return (key: ValidationKey | 'invalid') =>
    key === 'invalid' ? t('errors.invalid') : t(`validation.${key}`);
}

/** A message meant for the admin (validation and the like), already in the admin's language. */
export class AdminError extends Error {}
