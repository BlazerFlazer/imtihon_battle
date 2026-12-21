/**
 * Product rules shared by the server and both clients. Every limit and price lives here;
 * the server is the only place that enforces them.
 */

export const APP_NAME = 'Imtihon Battle';

/** Daily limits reset at 00:00 in this zone. */
export const APP_TIMEZONE = 'Asia/Tashkent';

// ── Practice ───────────────────────────────────────────────────────────
export const TEST_QUESTION_COUNT = 10;
export const ANSWER_OPTION_COUNT = 4;
export const ANSWER_LETTERS = ['A', 'B', 'C', 'D'] as const;
/** Optional practice timer: seconds per question before it counts as unanswered. */
export const PRACTICE_SECONDS_PER_QUESTION = 60;
/** An unfinished test of the same topic is resumed instead of starting over within this window. */
export const PRACTICE_RESUME_HOURS = 24;

// ── Freemium ───────────────────────────────────────────────────────────
export const FREE_DAILY_QUESTION_LIMIT = 15;

/**
 * Ranking fairness: practice answers earn ranking XP only for the first N questions of the
 * day, for everyone. PRO users can practise without limit, but it does not buy a higher place.
 * Battles are not capped.
 */
export const RANKED_PRACTICE_QUESTIONS_PER_DAY = FREE_DAILY_QUESTION_LIMIT;

// ── PRO ────────────────────────────────────────────────────────────────
/** One billing month = 30 days of PRO. */
export const PRO_DAYS_PER_MONTH = 30;

export const PRO_PLANS = [
  { id: 'pro_1m', months: 1, priceUzs: 35_000 },
  { id: 'pro_3m', months: 3, priceUzs: 75_000 },
  { id: 'pro_12m', months: 12, priceUzs: 180_000 },
] as const;

export type ProPlan = (typeof PRO_PLANS)[number];
export type ProPlanId = ProPlan['id'];

export const PRO_PLAN_IDS = PRO_PLANS.map((plan) => plan.id) as [ProPlanId, ...ProPlanId[]];

export const DEFAULT_PRO_PLAN_ID: ProPlanId = 'pro_3m';

// ── Mistakes review ("Работа над ошибками") ────────────────────────────
export const WEAK_TOPIC_ACCURACY_THRESHOLD = 0.7;
export const WEAK_TOPIC_MIN_ANSWERS = 5;

// ── Live battles ───────────────────────────────────────────────────────
export const BATTLE_CODE_LENGTH = 6;
export const BATTLE_QUESTION_TIME_MS = 15_000;
/** Time per question a host may pick in the battle builder. */
export const BATTLE_MIN_SECONDS_PER_QUESTION = 10;
export const BATTLE_MAX_SECONDS_PER_QUESTION = 30;
export const BATTLE_TITLE_MAX_LENGTH = 40;
export const BATTLE_MIN_QUESTIONS = 5;
export const BATTLE_MAX_QUESTIONS = 30;
export const BATTLE_DEFAULT_QUESTIONS = 10;
export const BATTLE_MAX_PLAYERS = 100;
/** Points for a correct answer, plus up to the same amount again for speed. */
export const BATTLE_BASE_POINTS = 500;
export const BATTLE_MAX_SPEED_BONUS = 500;
/** Pause between "question N" appearing and the timer starting, so every screen starts together. */
export const BATTLE_QUESTION_LEAD_MS = 2_500;
/** Before the first question: room for "3, 2, 1, BOSHLA!" on every screen. */
export const BATTLE_START_LEAD_MS = 4_000;
/** Correct answers in a row that double (×2) and triple (×3) a question's points. */
export const BATTLE_COMBO_X2_AT = 3;
export const BATTLE_COMBO_X3_AT = 5;
/** How long the answer and leaderboard stay up before the host's screen moves on by itself. */
export const BATTLE_REVEAL_MS = 7_000;
/**
 * If the host's client is gone, any participant may end a question or move on once this much
 * longer has passed. The server still refuses anything before the deadline.
 */
export const BATTLE_FALLBACK_GRACE_MS = 4_000;
/** Battle XP counts for the ranking only with this many players (no solo farming). */
export const BATTLE_RANKED_MIN_PLAYERS = 2;
/** The podium XP bonus needs at least this many players. */
export const BATTLE_PODIUM_MIN_PLAYERS = 3;

// ── Habits ─────────────────────────────────────────────────────────────
/** Daily goal in questions (practice and battles together). */
export const DAILY_GOAL_DEFAULT = 10;
export const DAILY_GOAL_MIN = 5;
export const DAILY_GOAL_MAX = 50;
/** Streak lengths with a one-time full-screen moment and a title. */
export const STREAK_MILESTONES = [7, 30, 100] as const;
/** After a ranked battle each player has a 1 in N chance of double XP. */
export const REWARD_BONUS_ODDS = 4;
/** …and a 1 in N chance of the rare LUCKY badge. */
export const REWARD_LUCKY_ODDS = 20;
/** Correct answers in one week that earn the secret YUZLIK badge. */
export const YUZLIK_WEEKLY_CORRECT = 100;
/** A correct battle answer faster than this counts towards the "Tezkor" title. */
export const QUICK_ANSWER_MS = 3_000;
/** Tashkent hours that count as night for the "Tungi boyqush" title: 23:00–04:59. */
export const NIGHT_HOURS = [23, 0, 1, 2, 3, 4] as const;
/** The newcomer gift, opened after the first finished test: days of PRO, no payment, no renewal. */
export const NEWCOMER_GIFT_PRO_DAYS = 3;
/** Avatar frame colours a player can pick in the profile. */
export const AVATAR_FRAMES = ['forest', 'lime', 'fuchsia', 'ink'] as const;
export type AvatarFrame = (typeof AVATAR_FRAMES)[number];

// ── Locales ────────────────────────────────────────────────────────────
export const LOCALES = ['uz', 'ru', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'uz';
/** Narrows any string (an html lang, a header) to a supported locale, Uzbek by default. */
export function asClientLocale(value: string | null | undefined): Locale {
  return LOCALES.find((locale) => locale === value) ?? DEFAULT_LOCALE;
}

// ── Author / feedback ──────────────────────────────────────────────────
export const AUTHOR_TELEGRAM_USERNAME = 'policecoding';
export const AUTHOR_TELEGRAM_URL = `https://t.me/${AUTHOR_TELEGRAM_USERNAME}`;

// ── XP and levels ──────────────────────────────────────────────────────
export const XP_PRACTICE_CORRECT = 10;
export const XP_PRACTICE_WRONG = 2;
/** Battle XP = points / BATTLE_POINTS_PER_XP, plus a podium bonus. */
export const BATTLE_POINTS_PER_XP = 50;
export const BATTLE_PODIUM_XP_BONUS = [50, 30, 20] as const;
/** Total XP needed to reach level n is LEVEL_XP_STEP * n * (n - 1) / 2: 100, 300, 600, 1000… */
export const LEVEL_XP_STEP = 100;

/** Friends per user; keeps the friends ranking a cheap query. */
export const FRIEND_LIMIT = 200;
/** Rows in the global rankings (the viewer's own row is added below when outside). */
export const LEADERBOARD_SIZE = 50;
/** Seconds a global ranking may be served from cache. */
export const LEADERBOARD_CACHE_SECONDS = 60;
/** A test counts as perfect with every answer right and at least this many questions. */
export const PERFECT_TEST_MIN_QUESTIONS = TEST_QUESTION_COUNT;

/** "Haftaning eng qiyin savoli": answers over this many days, and at least this many of them. */
export const WEEKLY_QUESTION_DAYS = 7;
export const WEEKLY_QUESTION_MIN_ANSWERS = 5;
/** "Hozir onlayn" appears from this many people: alone, it would only count you. */
/** "62% answered correctly" after an answer needs at least this many answers behind it. */
export const QUESTION_STATS_MIN_ANSWERS = 10;
export const ONLINE_MIN_SHOWN = 2;
