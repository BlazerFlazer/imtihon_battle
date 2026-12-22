import 'server-only';
import { GrammyError } from 'grammy';
import { ApiError } from '@/lib/api/errors';
import { botApi } from '@/lib/bot/api';
import { db } from '@/lib/db';

/** Vercel Cron calls with `Authorization: Bearer <CRON_SECRET>`; anything else is refused. */
export function assertCron(request: Request): void {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    throw new ApiError(401, 'UNAUTHORIZED');
  }
}

// Telegram allows about 30 messages a second to different chats; stay under it.
const GAP_MS = 40;
// Leave headroom under the function's maxDuration.
const BUDGET_MS = 50_000;
const MAX_RETRY_AFTER_SECONDS = 5;

export interface BroadcastResult {
  sent: number;
  failed: number;
  blocked: number;
  /** Recipients left when the time budget ran out; they miss this message. */
  remaining: number;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Sends once more after the pause Telegram asks for (429), so that recipient is not skipped. */
async function sendPaced(send: () => Promise<unknown>): Promise<void> {
  try {
    await send();
  } catch (error) {
    if (!(error instanceof GrammyError) || error.error_code !== 429) throw error;
    const seconds = error.parameters.retry_after ?? 1;
    // A long ban would outlast the function: count this one as failed and move on.
    if (seconds > MAX_RETRY_AFTER_SECONDS) throw error;
    await pause(seconds * 1000);
    await send();
  }
}

/**
 * Sends one message per recipient, paced for Telegram's limits. Users who blocked the bot are
 * marked so later broadcasts skip them.
 */
export async function broadcast<T extends { id: string; telegramId: bigint }>(
  recipients: T[],
  send: (recipient: T) => Promise<unknown>,
): Promise<BroadcastResult> {
  const started = Date.now();
  const result: BroadcastResult = { sent: 0, failed: 0, blocked: 0, remaining: 0 };
  for (const [index, recipient] of recipients.entries()) {
    if (Date.now() - started > BUDGET_MS) {
      result.remaining = recipients.length - index;
      break;
    }
    try {
      await sendPaced(() => send(recipient));
      result.sent += 1;
    } catch (error) {
      if (error instanceof GrammyError && error.error_code === 403) {
        result.blocked += 1;
        // updateMany: the account may have been deleted since the list was read.
        await db.user.updateMany({ where: { id: recipient.id }, data: { botStarted: false } });
      } else {
        result.failed += 1;
        console.error('[cron] send failed', error);
      }
    }
    await pause(GAP_MS);
  }
  return result;
}

export { botApi };
