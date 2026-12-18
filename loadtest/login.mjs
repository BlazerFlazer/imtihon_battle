// Signs in the load-test players on a deployment and writes their Mini App tokens to a file.
//
//   TELEGRAM_BOT_TOKEN=... BASE_URL=https://imtihon-battle.vercel.app COUNT=100 \
//     node loadtest/login.mjs <out.json>
//
// The players are made-up Telegram accounts "Loadtest 001…" with ids from LOADTEST_ID_BASE + 1,
// a range no real Telegram account uses, so they can be found and deleted afterwards. Their
// initData is signed here with the bot token, exactly as Telegram signs it; the token itself
// never leaves this process. Sign-in is limited to 20 a minute per IP, so this paces itself.
import { createHmac } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const LOADTEST_ID_BASE = 9_100_000_000_000;

const botToken = process.env.TELEGRAM_BOT_TOKEN;
const baseUrl = (process.env.BASE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const count = Number(process.env.COUNT ?? 100);
const out = process.argv[2];
if (!botToken || !out) {
  console.error(
    'Usage: TELEGRAM_BOT_TOKEN=... BASE_URL=... COUNT=100 node loadtest/login.mjs <out.json>',
  );
  process.exit(1);
}

const PACE_MS = 3_200; // ~19 sign-ins a minute, under the 20/min limit.

function initData(index) {
  const number = String(index).padStart(3, '0');
  const params = new URLSearchParams({
    auth_date: String(Math.floor(Date.now() / 1000)),
    user: JSON.stringify({
      id: LOADTEST_ID_BASE + index,
      first_name: 'Loadtest',
      last_name: number,
      username: `loadtest_${number}`,
      language_code: 'en',
    }),
  });
  const checkString = [...params.entries()]
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
  params.set('hash', createHmac('sha256', secret).update(checkString).digest('hex'));
  return params.toString();
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const players = [];
for (let index = 1; index <= count; index += 1) {
  for (;;) {
    const response = await fetch(`${baseUrl}/api/auth/telegram/webapp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ initData: initData(index), cookie: false }),
    });
    if (response.status === 429) {
      const wait = Number(response.headers.get('retry-after') ?? 10);
      console.log(`rate limited, waiting ${wait}s`);
      await sleep(wait * 1000);
      continue;
    }
    if (!response.ok) {
      console.error(`player ${index}: HTTP ${response.status} ${await response.text()}`);
      process.exit(1);
    }
    const body = await response.json();
    players.push({ index, userId: body.user.id, token: body.token, expiresAt: body.expiresAt });
    break;
  }
  if (index % 10 === 0) console.log(`${index}/${count} signed in`);
  if (index < count) await sleep(PACE_MS);
}

writeFileSync(out, JSON.stringify(players));
console.log(`wrote ${players.length} players to ${out}`);
