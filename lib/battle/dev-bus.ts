import 'server-only';
import { EventEmitter } from 'node:events';
import type { BattleEvent } from '@/lib/shared/battle';

/**
 * Development-only stand-in for Supabase Realtime: one process, so an EventEmitter reaches every
 * open stream. Never used in production, where serverless instances share no memory.
 */
interface DevBus {
  emitter: EventEmitter;
  online: Map<string, Map<string, number>>;
}

const globalForBus = globalThis as unknown as { battleDevBus?: DevBus };
const bus: DevBus = (globalForBus.battleDevBus ??= {
  emitter: new EventEmitter().setMaxListeners(2000),
  online: new Map(),
});

export function devPublish(code: string, event: BattleEvent): void {
  bus.emitter.emit(code, event);
}

export function devSubscribe(code: string, listener: (event: BattleEvent) => void): () => void {
  bus.emitter.on(code, listener);
  return () => bus.emitter.off(code, listener);
}

function broadcastPresence(code: string): void {
  devPublish(code, { type: 'presence', online: devOnline(code) });
}

export function devOnline(code: string): string[] {
  return [...(bus.online.get(code)?.keys() ?? [])];
}

/** Counts connections per user, so a second tab closing does not mark the user offline. */
export function devPresenceEnter(code: string, userId: string): () => void {
  const room = bus.online.get(code) ?? new Map<string, number>();
  bus.online.set(code, room);
  room.set(userId, (room.get(userId) ?? 0) + 1);
  broadcastPresence(code);
  return () => {
    const count = (room.get(userId) ?? 1) - 1;
    if (count <= 0) room.delete(userId);
    else room.set(userId, count);
    broadcastPresence(code);
  };
}
