// Points the bot at this deployment's webhook. Run once after deploying (and after changing the secret):
//   node --env-file=.env.production.local scripts/set-webhook.mjs
// Needs TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and NEXT_PUBLIC_APP_URL (https).
const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '');

if (!token || !secret || !appUrl?.startsWith('https://')) {
  console.error(
    'Set TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and an https NEXT_PUBLIC_APP_URL.',
  );
  process.exit(1);
}

const call = async (method, body) => {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  });
  const json = await response.json();
  if (!json.ok) throw new Error(`${method}: ${json.description}`);
  return json.result;
};

await call('setWebhook', {
  url: `${appUrl}/api/telegram/webhook`,
  secret_token: secret,
  allowed_updates: ['message', 'callback_query'],
});
const info = await call('getWebhookInfo');
console.log(`Webhook: ${info.url}\nPending updates: ${info.pending_update_count}`);
if (info.last_error_message) console.log(`Last error: ${info.last_error_message}`);

// Command menu and the "Open app" button next to the message field.
await call('setMyCommands', {
  commands: [
    { command: 'start', description: 'Boshlash va ilovani ochish' },
    { command: 'battle', description: 'Battle yaratish' },
    { command: 'stats', description: 'Mening statistikam' },
    { command: 'pro', description: 'PRO obuna haqida' },
    { command: 'settings', description: 'Eslatmalar' },
    { command: 'feedback', description: 'Muallifga yozish' },
  ],
});
await call('setChatMenuButton', {
  menu_button: { type: 'web_app', text: 'Ilova', web_app: { url: `${appUrl}/tma` } },
});
console.log('Commands and menu button set.');
