/**
 * How a browser follows a battle:
 * - supabase: private Realtime channel (production);
 * - sse: in-process event stream from the dev server (local development without Supabase);
 * - poll: re-fetch the snapshot every few seconds (fallback when Realtime is not configured).
 */
export type BattleRealtimeConfig =
  { mode: 'supabase'; url: string; anonKey: string } | { mode: 'sse' } | { mode: 'poll' };

export function battleChannelName(code: string): string {
  return `battle:${code}`;
}
