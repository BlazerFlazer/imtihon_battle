# Imtihon Battle

Exam prep for Uzbekistan's DTM and IELTS that feels like a game: topic tests with step-by-step solutions, a "fix your mistakes" mode built from your weak spots, and 15-second live battles with friends. It runs on the web and inside Telegram as a Mini App, in Uzbek, Russian and English.

**Live:** [imtihon-battle.vercel.app](https://imtihon-battle.vercel.app) · **Telegram:** [@imtihonbattle_bot](https://t.me/imtihonbattle_bot) · **Feedback:** [@policecoding](https://t.me/policecoding)

![Landing page](docs/screenshots/landing.png)

| Dashboard                                              | Practice test                                    |
| ------------------------------------------------------ | ------------------------------------------------ |
| ![Dashboard](docs/screenshots/dashboard.png)           | ![Practice test](docs/screenshots/practice.png)  |
| **Battle results**                                     | **Leaderboard**                                  |
| ![Battle results](docs/screenshots/battle-results.png) | ![Leaderboard](docs/screenshots/leaderboard.png) |
| **Profile**                                            | **Admin panel**                                  |
| ![Profile](docs/screenshots/profile.png)               | ![Admin panel](docs/screenshots/admin.png)       |

<p>
  <img src="docs/screenshots/mobile-dashboard.png" alt="Dashboard on a phone" width="260">
  <img src="docs/screenshots/mobile-battle.png" alt="Battle results on a phone" width="260">
</p>

## What it does

- **Practice.** Tests by exam, subject and topic, with LaTeX formulas and images. Every answer is checked on the server; the correct option and the explanation only reach the browser after you answer.
- **Fix your mistakes.** Weak topics ranked by accuracy and a test built from the questions you got wrong.
- **Live battles.** Open a room, share a 6-digit code, link or QR code, and up to 100 players answer the same questions against the clock. Points for being right and fast, a live leaderboard between questions, a podium at the end. Battles don't use the daily limit.
- **Progress.** XP and levels, daily streaks, badges, an activity heat map, a weekly and an all-time leaderboard (global and among friends). Rankings come from XP only, so they can't be bought.
- **Telegram.** The same app opens as a Mini App with the user's Telegram theme, native back button and haptics. The bot sends a daily question and streak reminders, and handles battle invites.
- **PRO.** Free players get 15 questions a day and the core topics; PRO unlocks unlimited questions, premium topics, step-by-step solutions and the mistakes mode. Payment is a card transfer with a receipt photo that an admin approves, on the website only: Telegram allows paid digital goods inside bots and Mini Apps only for Stars, so the bot and the Mini App show the PRO status and nothing else.
- **Admin panel.** Stats and sign-up chart, the exam/subject/topic catalog, a question editor with a live formula preview, CSV and Excel import, users (PRO grants, bans), payment review and question reports. Admins can also approve receipts from the bot.
- **Three languages.** Uzbek at `/`, Russian at `/ru`, English at `/en`, with a language switcher. Questions are stored in all three; the bot and its messages follow each user's language.

## Stack

|              |                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------ |
| App          | Next.js 15 (App Router), React 19, TypeScript (strict)                                           |
| UI           | Tailwind CSS 4, Radix UI, Framer Motion, React Three Fiber for the 3D scenes, Recharts           |
| Data         | Supabase Postgres through Prisma 7                                                               |
| Live battles | Supabase Realtime (private channels with short-lived tokens), polling as a fallback              |
| Files        | Supabase Storage (private bucket for receipts)                                                   |
| Telegram     | grammY bot on a webhook, Telegram Login Widget, Mini App SDK                                     |
| i18n and SEO | next-intl, localized metadata, sitemap, hreflang, Open Graph images from `next/og`, PWA manifest |
| Hosting      | Vercel only: pages, API, bot webhook and Vercel Cron in one project                              |

```
app/[locale]/   pages: landing, dashboard, practice, battle, leaderboard, profile, friends, PRO, admin, Mini App (/tma)
app/api/        REST API, Telegram webhook, cron jobs
lib/            domain logic: auth, practice, battle engine, progress, payments, bot, i18n
messages/       uz.json, ru.json, en.json
prisma/         schema, migrations, seed (catalog, questions, 30 demo users)
loadtest/       k6 scripts and the production load test report
```

## Security

- Secrets live in environment variables only. The card number, bot token and service keys never reach the client bundle.
- Telegram sign-in data (Login Widget and Mini App `initData`) is verified on the server with the bot token; `initDataUnsafe` is never trusted.
- The correct answer is never sent before the user has answered. Scores, the daily limit and PRO access are all decided on the server.
- Rate limits on sign-in, answers, battles and payments, kept in Postgres so they hold across serverless instances.
- Same-origin checks on cookie-authenticated requests, `__Host-` session cookies, and `nosniff`, referrer and permissions policy headers.

## Load test

Run against production on 18 December 2026 with k6. Full results, graphs and the scripts to repeat it: [loadtest/REPORT.md](loadtest/REPORT.md).

| Test                                | Requests | Failed | p95                      |
| ----------------------------------- | -------- | ------ | ------------------------ |
| 100 players at once for 4.5 minutes | 13,230   | 0      | API 723 ms, pages 1.73 s |
| One battle with 50 players          | 2,707    | 0      | answer 834 ms            |

## Run it locally

You need Node.js 22+, pnpm 10 and, for the bot, a Telegram bot from [@BotFather](https://t.me/BotFather).

```bash
pnpm install
cp .env.example .env.local      # fill it in; see the comments in the file
pnpm db:local                   # Postgres on localhost:5434, in its own terminal
pnpm db:migrate                 # create the tables
pnpm db:seed                    # catalog, questions and 30 demo users
pnpm dev                        # http://localhost:3000
```

Telegram's Login Widget doesn't work on localhost. Set `DEV_LOGIN=1` in `.env.local` to sign in as a demo user from `/login`.

| Command            | What it does                              |
| ------------------ | ----------------------------------------- |
| `pnpm dev`         | Dev server with Turbopack                 |
| `pnpm build`       | Production build                          |
| `pnpm test`        | Unit tests (Node's test runner)           |
| `pnpm check`       | Type check, lint and formatting           |
| `pnpm db:studio`   | Browse the database                       |
| `pnpm icons`       | Regenerate the favicon, app and PWA icons |
| `pnpm bot:webhook` | Point the bot at a deployment             |

## Deploy

Everything runs on Vercel; Supabase provides the database, Realtime and Storage.

1. **Supabase.** Create a project. Copy the pooled (port 6543) and direct (port 5432) connection strings, the project URL, the anon and service-role keys and the JWT secret. In Storage, create two buckets: `receipts` (private) and `question-images`. Run [`supabase/realtime.sql`](supabase/realtime.sql) in the SQL editor and turn off "Allow public access" in the Realtime settings.
2. **Telegram.** Create a bot with @BotFather and note its token and username. Create a Mini App with `/newapp` pointing at `https://<your-domain>/tma`, and link the website to the bot with `/setdomain` → `<your-domain>` so the Login Widget works.
3. **Vercel.** Import the repository (or run `vercel deploy --prod` from the project folder). `vercel.json` already sets the build command, the `fra1` region and the two cron jobs. Add every variable from [`.env.example`](.env.example) in Project → Settings → Environment Variables, with `NEXT_PUBLIC_APP_URL` set to the deployment's address. Don't set `DEV_LOGIN`.
4. **First deploy.** The build applies the database migrations. Set `SEED_ON_BUILD=1` for the first deploy only, to load the catalog and the demo data, then remove it.
5. **Bot.** Register the webhook, then the commands and menu button in all three languages:

   ```bash
   node --env-file=.env.production.local scripts/set-webhook.mjs
   curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://<your-domain>/api/telegram/setup
   ```

6. **Admin.** The Telegram user in `ADMIN_TELEGRAM_ID` becomes an admin on their next sign-in and receives payment receipts in the bot.

The daily question goes out at 09:00 and streak reminders at 19:00; on Sundays at 21:00 players in 11th to 20th place hear how far the top 10 is; on Mondays and on the 1st at 10:00 a new week or month starts (last month's numbers and a goal). Players who leave a battle early hear how it ended. All Tashkent time (Vercel Cron, protected by `CRON_SECRET`).

## Feedback

Questions, bugs and ideas: [@policecoding](https://t.me/policecoding) on Telegram.
