import 'server-only';
import { SignJWT } from 'jose';
import { realtimeEnv } from '@/lib/env.server';
import type { BattleEvent } from '@/lib/shared/battle';
import { battleChannelName, type BattleRealtimeConfig } from '@/lib/shared/battle-realtime';
import { devPublish } from './dev-bus';

const isDev = () => process.env.NODE_ENV !== 'production';

export function battleRealtimeConfig(): BattleRealtimeConfig {
  const env = realtimeEnv();
  if (env) return { mode: 'supabase', url: env.url, anonKey: env.anonKey };
  return isDev() ? { mode: 'sse' } : { mode: 'poll' };
}

let warned = false;

/**
 * Publishes events to `battle:<code>` after the database change is committed. A failed publish
 * is logged, not thrown: clients re-read the snapshot on reconnect, and the database stays right.
 */
export async function publishBattleEvents(code: string, events: BattleEvent[]): Promise<void> {
  if (events.length === 0) return;
  const env = realtimeEnv();
  if (!env) {
    if (isDev()) for (const event of events) devPublish(code, event);
    else if (!warned) {
      warned = true;
      console.warn('[battle] Supabase Realtime is not configured; clients fall back to polling');
    }
    return;
  }
  try {
    const response = await fetch(`${env.url}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: env.serviceRoleKey,
        Authorization: `Bearer ${env.serviceRoleKey}`,
      },
      body: JSON.stringify({
        messages: events.map((event) => ({
          topic: battleChannelName(code),
          event: event.type,
          payload: event,
          private: true,
        })),
      }),
    });
    if (!response.ok) {
      console.error('[battle] broadcast failed', response.status, await response.text());
    }
  } catch (error) {
    console.error('[battle] broadcast failed', error);
  }
}

export const REALTIME_TOKEN_TTL_SECONDS = 3 * 60 * 60;

/**
 * Short-lived JWT for one private channel. The RLS policies in supabase/realtime.sql let it
 * receive broadcasts and track presence on `battle:<code>` only; it cannot broadcast.
 */
export async function signRealtimeToken(userId: string, code: string) {
  const env = realtimeEnv();
  if (!env) return null;
  const expiresAt = Math.floor(Date.now() / 1000) + REALTIME_TOKEN_TTL_SECONDS;
  const token = await new SignJWT({ role: 'authenticated', battle: code })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(userId)
    .setAudience('authenticated')
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(new TextEncoder().encode(env.jwtSecret));
  return { token, expiresAt };
}
