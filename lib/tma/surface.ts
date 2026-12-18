import 'server-only';
import { cookies } from 'next/headers';
import { MINI_APP_COOKIE } from '@/lib/auth/cookies';

/**
 * True when this request comes from the Telegram Mini App (its sign-in sets a marker cookie next to
 * the session). Telegram allows paid digital goods there only for Stars, so PRO is not sold inside
 * Telegram: the Mini App shows the PRO status, the website sells it.
 */
export async function isMiniApp(): Promise<boolean> {
  return (await cookies()).get(MINI_APP_COOKIE)?.value === '1';
}
