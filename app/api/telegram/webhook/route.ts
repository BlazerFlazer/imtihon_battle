import { webhookCallback } from 'grammy';
import { getBot } from '@/lib/bot/bot';
import { telegramWebhookSecret } from '@/lib/env.server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

let handler: ((request: Request) => Promise<Response>) | null = null;

/**
 * Telegram updates. grammY compares X-Telegram-Bot-Api-Secret-Token with TELEGRAM_WEBHOOK_SECRET
 * and answers 401 on mismatch; without a configured secret every update is refused.
 */
export async function POST(request: Request): Promise<Response> {
  const secretToken = telegramWebhookSecret();
  if (!secretToken) {
    console.error('[bot] TELEGRAM_WEBHOOK_SECRET is missing or too short; refusing updates');
    return new Response('Webhook is not configured', { status: 503 });
  }
  handler ??= webhookCallback(getBot(), 'std/http', {
    secretToken,
    onTimeout: 'return',
    timeoutMilliseconds: 9_000,
  });
  return handler(request);
}
