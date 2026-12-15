import 'server-only';
import type { Route } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ApiError } from '@/lib/api/errors';
import { getCurrentUser } from '@/lib/auth/session';
import { isBattleCode } from '@/lib/shared/battle';
import { getBattleSnapshot } from './engine';

/** Signed-in user plus the battle snapshot, or the login redirect / 404 page. */
export async function loadBattlePage(code: string, path: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${path}` as Route);
  if (!isBattleCode(code)) notFound();
  try {
    return { user, snapshot: await getBattleSnapshot(user, code) };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}
