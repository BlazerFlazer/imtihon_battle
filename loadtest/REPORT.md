# Load test report

Production, https://imtihon-battle.vercel.app, 18 December 2026.

|          |                                                                                                    |
| -------- | -------------------------------------------------------------------------------------------------- |
| Tool     | k6 v2.4.0, one machine in Tashkent (all times include the round trip to Europe)                    |
| App      | Vercel Functions in `fra1` (Frankfurt), Next.js 15                                                 |
| Database | Supabase Postgres in `eu-west-1`, Prisma 7                                                         |
| Players  | 100 made-up Telegram accounts, signed in through the real Mini App sign-in, deleted after the test |

## Results

| Test                                | Requests      | Failed | p95                         | Median                      | Verdict |
| ----------------------------------- | ------------- | ------ | --------------------------- | --------------------------- | ------- |
| 100 players at once, 4.5 min        | 13,230 (47/s) | 0      | API 723 ms, pages 1.73 s    | API 461 ms, pages 690 ms    | Passed  |
| One battle, 50 players, 5 questions | 2,707 (21/s)  | 0      | answer 834 ms, state 773 ms | answer 629 ms, state 537 ms | Passed  |

Every threshold passed: under 1% failed requests (0% measured), API p95 under 1.5 s, page p95 under 2 s, battle answers p95 under 1.5 s.

### 100 players at once

Ramp to 100 virtual players over a minute, hold for 3 minutes, ramp down for 30 seconds. Each player, in a loop with 2–5 s of pause:

- opens a public page (`/`, `/ru` or `/en`);
- reads the leaderboard (week or all time) and their daily usage;
- runs a practice test: starts one on a free topic, reads it, answers the next question after 1–4 s.

| Metric                             | Value                                 |
| ---------------------------------- | ------------------------------------- |
| Requests                           | 13,230, none failed                   |
| Checks                             | 7,818 of 7,818 passed                 |
| API requests                       | median 461 ms, p90 679 ms, p95 723 ms |
| Pages                              | median 690 ms, p90 1.17 s, p95 1.73 s |
| Practice answers accepted          | 1,500 of 1,500, p95 831 ms            |
| Answers refused by the daily limit | 1,006                                 |

The free plan allows 15 questions a day, and 100 free players × 15 = exactly the 1,500 answers that were accepted: every answer beyond that was refused with `DAILY_LIMIT`, as designed. The limit holds under concurrent load.

A few single requests took longer (up to 12.3 s for a page, 7 s for an API call), most likely new serverless instances starting during the ramp-up. They are outliers: p95 stayed under 1.8 s.

### One battle with 50 players

Player 1 creates a room (Mathematics, 5 questions); the other 49 join by code over 20 seconds; the host starts once all 50 are in. On every question each player answers after 1–8 s, the host closes the question when everyone has answered or the 15 s are up, and moves on after the 7 s answer screen.

| Metric           | Value                                                |
| ---------------- | ---------------------------------------------------- |
| Players joined   | 50 of 50                                             |
| Answers accepted | 250 of 250 (50 players × 5 questions)                |
| Answer time      | median 629 ms, p95 834 ms, max 1.1 s                 |
| State reads      | median 537 ms, p95 773 ms                            |
| Requests         | 2,707, none failed                                   |
| Result           | battle finished, all 50 players in the final ranking |

Here the players read the game state by polling every 1.5 s. Real clients listen to the Supabase Realtime channel instead and only read the state when they open or reconnect, so a real 50-player game puts less load on the API than this test.

## Files

- `reports/load-100-vus.html`, `reports/battle-50-players.html`: k6 web dashboard exports with graphs over time.
- `reports/*.json`: k6 summary exports.
- `reports/*.txt`: the k6 end-of-test summaries.

## How to run it again

1. Sign in the players. Sign-in is limited to 20 a minute per IP, so 100 players take about 5.5 minutes; their tokens are valid for an hour. The bot token signs the Mini App sign-in data locally and is never sent anywhere.

   ```bash
   TELEGRAM_BOT_TOKEN=... BASE_URL=https://imtihon-battle.vercel.app COUNT=100 \
     node loadtest/login.mjs /tmp/players.json
   ```

2. Run the tests (add `-e SMOKE=1` to `load.js` for a 30-second check with 5 players):

   ```bash
   K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=loadtest/reports/load-100-vus.html \
     k6 run -e BASE_URL=https://imtihon-battle.vercel.app -e PLAYERS=/tmp/players.json loadtest/load.js
   K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=loadtest/reports/battle-50-players.html \
     k6 run -e BASE_URL=https://imtihon-battle.vercel.app -e PLAYERS=/tmp/players.json loadtest/battle.js
   ```

3. Delete the test players. Their Telegram ids start at 9,100,000,000,001, a range no real account uses; everything they created (answers, attempts, battles, weekly XP) is deleted with them:

   ```sql
   delete from "User"
   where "telegramId" between 9100000000001 and 9100000000999
     and "firstName" = 'Loadtest' and username like 'loadtest\_%';
   ```
