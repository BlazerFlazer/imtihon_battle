import 'server-only';
import { notFound } from '@/lib/api/errors';
import { isBattleCode } from '@/lib/shared/battle';

export type BattleRouteContext = { params: Promise<{ code: string }> };

export async function battleCodeParam(context: BattleRouteContext): Promise<string> {
  const { code } = await context.params;
  if (!isBattleCode(code)) throw notFound();
  return code;
}
