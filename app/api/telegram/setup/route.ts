import { ApiError } from '@/lib/api/errors';
import { apiRoute, noStoreJson } from '@/lib/api/http';
import { assertCron } from '@/lib/cron/broadcast';

const COMMANDS = [
  { command: 'start', description: 'Boshlash va ilovani ochish' },
  { command: 'battle', description: 'Battle yaratish' },
  { command: 'stats', description: 'Mening statistikam' },
  { command: 'pro', description: 'PRO obuna haqida' },
  { command: 'settings', description: 'Eslatmalar' },
  { command: 'feedback', description: 'Muallifga yozish' },
];

/**
 * Points the bot at this deployment (webhook, command menu, Mini App menu button) from the
 * server, so the bot token never has to leave Vercel. Protected with CRON_SECRET:
 *   curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://<domain>/api/telegram/setup
 */
export const POST = apiRoute(async (request) => {
  assertCron(request);
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '');
  if (!token || !secret || !appUrl?.startsWith('https://')) {
    throw new ApiError(503, 'SERVER_MISCONFIGURED');
  }
  const call = async (method: string, body: unknown) => {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = (await response.json()) as { ok: boolean; description?: string; result?: unknown };
    return { method, ok: json.ok, description: json.description, result: json.result };
  };
  const results = [
    await call('setWebhook', {
      url: `${appUrl}/api/telegram/webhook`,
      secret_token: secret,
      allowed_updates: ['message', 'callback_query'],
    }),
    await call('setMyCommands', { commands: COMMANDS }),
    await call('setChatMenuButton', {
      menu_button: { type: 'web_app', text: 'Ilova', web_app: { url: `${appUrl}/tma` } },
    }),
    await call('getWebhookInfo', {}),
  ];
  return noStoreJson({ results });
});
