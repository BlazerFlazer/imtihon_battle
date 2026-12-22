import 'server-only';
import type { Bot, Context } from 'grammy';
import type { InlineKeyboardButton, User as TelegramUser } from 'grammy/types';
import { ApiError } from '@/lib/api/errors';
import { isProActive, upsertTelegramUser } from '@/lib/auth/users';
import { createBattle } from '@/lib/battle/engine';
import { db, type User } from '@/lib/db';
import { publicAppUrl } from '@/lib/env.server';
import { getCatalog } from '@/lib/practice/catalog';
import { getMyPlaces } from '@/lib/progress/leaderboard';
import { formatBattleCode } from '@/lib/shared/battle';
import {
  AUTHOR_TELEGRAM_URL,
  BATTLE_DEFAULT_QUESTIONS,
  FREE_DAILY_QUESTION_LIMIT,
  type Locale,
} from '@/lib/shared/constants';
import { formatDay, formatNumber } from '@/lib/shared/format';
import { localize, type LocalizedText } from '@/lib/shared/localized';
import { currentStreak, dateKeyToDate } from '@/lib/shared/progression';
import { botLocale, botTranslator } from './i18n';
import { escapeHtml } from './messages';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

/** A button that opens the Mini App at a page (`go` is read by /tma). */
export function miniAppButton(text: string, go?: string): InlineKeyboardButton | null {
  const app = publicAppUrl();
  if (!app) return null;
  return { text, web_app: { url: go ? `${app}/tma?go=${encodeURIComponent(go)}` : `${app}/tma` } };
}

function keyboard(...rows: (InlineKeyboardButton | null)[][]) {
  const inline_keyboard = rows
    .map((row) => row.filter((button): button is InlineKeyboardButton => button !== null))
    .filter((row) => row.length > 0);
  return inline_keyboard.length > 0 ? { reply_markup: { inline_keyboard } } : {};
}

export async function accountFor(from: TelegramUser): Promise<User> {
  return upsertTelegramUser({
    telegramId: BigInt(from.id),
    firstName: from.first_name,
    lastName: from.last_name ?? null,
    username: from.username ?? null,
    photoUrl: null,
    languageCode: from.language_code ?? null,
  });
}

/** The sender's language: saved on their account, else guessed from Telegram. */
async function localeOf(ctx: Context): Promise<Locale> {
  if (!ctx.from) return botLocale(null);
  const saved = await db.user.findUnique({
    where: { telegramId: BigInt(ctx.from.id) },
    select: { language: true },
  });
  return botLocale(saved?.language, ctx.from.language_code);
}

async function sendWelcome(ctx: Context, locale: Locale) {
  const t = botTranslator(locale);
  await ctx.reply(t('bot.welcome', { brand: '<b>Imtihon Battle</b>' }), {
    parse_mode: 'HTML',
    ...keyboard([miniAppButton(t('bot.openApp'))]),
  });
}

async function handleStart(ctx: Context, payload: string) {
  if (!ctx.from) return;
  const user = await accountFor(ctx.from);
  await db.user.update({ where: { id: user.id }, data: { botStarted: true } });
  const locale = botLocale(user.language);
  const t = botTranslator(locale);

  const room = /^room_(\d{6})$/.exec(payload);
  if (room?.[1]) {
    await ctx.reply(t('bot.roomWaiting', { code: `<b>${formatBattleCode(room[1])}</b>` }), {
      parse_mode: 'HTML',
      ...keyboard([miniAppButton(t('bot.joinBattle'), `room_${room[1]}`)]),
    });
    return;
  }
  await sendWelcome(ctx, locale);
}

async function handleBattle(ctx: Context) {
  const locale = await localeOf(ctx);
  const catalog = await getCatalog();
  const rows = catalog.flatMap((exam) =>
    exam.subjects.map((subject) => [
      {
        text: `${localize(exam.title, locale)}, ${localize(subject.title, locale)}`,
        callback_data: `bt:new:${subject.id}`,
      },
    ]),
  );
  await ctx.reply(botTranslator(locale)('bot.pickSubject'), {
    reply_markup: { inline_keyboard: rows },
  });
}

async function handleBattleCreate(ctx: Context, subjectId: string) {
  if (!ctx.from) return;
  const user = await accountFor(ctx.from);
  const t = botTranslator(botLocale(user.language));
  try {
    const { code } = await createBattle(user, {
      subjectId,
      topicId: null,
      questionCount: BATTLE_DEFAULT_QUESTIONS,
      hostPlays: true,
    });
    await ctx.answerCallbackQuery();
    const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
    const shortName = process.env.NEXT_PUBLIC_TELEGRAM_MINIAPP_SHORT_NAME;
    const inviteLink =
      bot && shortName
        ? `https://t.me/${bot}/${shortName}?startapp=room_${code}`
        : bot
          ? `https://t.me/${bot}?start=room_${code}`
          : null;
    await ctx.reply(t('bot.battleReady', { code: `<b>${formatBattleCode(code)}</b>` }), {
      parse_mode: 'HTML',
      ...keyboard(
        [miniAppButton(t('bot.openRoom'), `room_${code}`)],
        [
          inviteLink
            ? {
                text: t('bot.callFriends'),
                url: `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(t('bot.shareText'))}`,
              }
            : null,
        ],
      ),
    });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    // ApiError carries a code; its own message is only set for developer-facing text.
    const text = error.custom ? error.message : t(`errors.${error.code}`);
    await ctx.answerCallbackQuery({ text, show_alert: true });
  }
}

async function handleStats(ctx: Context) {
  if (!ctx.from) return;
  const user = await db.user.findUnique({ where: { telegramId: BigInt(ctx.from.id) } });
  const locale = botLocale(user?.language, ctx.from.language_code);
  const t = botTranslator(locale);
  if (!user) {
    await ctx.reply(t('bot.noStats'), {
      ...keyboard([miniAppButton(t('bot.openApp'))]),
    });
    return;
  }
  const [stats, places, badges] = await Promise.all([
    db.topicStat.aggregate({
      where: { userId: user.id },
      _sum: { correct: true, total: true },
    }),
    getMyPlaces(user),
    db.userBadge.count({ where: { userId: user.id } }),
  ]);
  const correct = stats._sum.correct ?? 0;
  const total = stats._sum.total ?? 0;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const place = (rank: number | undefined) =>
    rank ? `<b>${t('bot.stats.place', { rank })}</b>` : t('bot.stats.noPlace');
  const streakDays = t('common.days', {
    count: currentStreak(user.streak, user.lastActiveDate, undefined, user.lastFreezeWeek),
  });
  const lines = [
    t('bot.stats.title', { name: `<b>${escapeHtml(user.firstName)}</b>` }),
    '',
    t('bot.stats.level', { level: `<b>${user.level}</b>`, xp: formatNumber(user.xp, locale) }),
    t('bot.stats.streak', { days: `<b>${streakDays}</b>`, longest: user.longestStreak }),
    t('bot.stats.answers', { total: formatNumber(total, locale), accuracy: `<b>${accuracy}%</b>` }),
    t('bot.stats.week', { place: place(places.week?.rank) }),
    t('bot.stats.all', { place: place(places.all?.rank) }),
    t('bot.stats.badges', { count: badges }),
    isProActive(user) && user.proUntil
      ? t('bot.stats.proUntil', { date: formatDay(user.proUntil, locale) })
      : t('bot.stats.free'),
  ];
  await ctx.reply(lines.join('\n'), {
    parse_mode: 'HTML',
    ...keyboard([miniAppButton(t('bot.openProfile'), 'profile')]),
  });
}

/** The PRO status only: no prices or purchase inside Telegram (paid digital goods there are Stars-only). */
async function handlePro(ctx: Context) {
  if (!ctx.from) return;
  const user = await db.user.findUnique({ where: { telegramId: BigInt(ctx.from.id) } });
  const locale = botLocale(user?.language, ctx.from.language_code);
  const t = botTranslator(locale);
  const text =
    user && isProActive(user) && user.proUntil
      ? t('bot.pro.active', { date: `<b>${formatDay(user.proUntil, locale)}</b>` })
      : t('bot.pro.free', { limit: FREE_DAILY_QUESTION_LIMIT });
  await ctx.reply(text, { parse_mode: 'HTML' });
}

async function handleFeedback(ctx: Context) {
  const t = botTranslator(await localeOf(ctx));
  await ctx.reply(
    t('bot.feedback'),
    keyboard([{ text: t('bot.writeAuthor'), url: AUTHOR_TELEGRAM_URL }]),
  );
}

function settingsKeyboard(
  user: Pick<User, 'notifyDailyQuestion' | 'notifyStreakReminder' | 'notifyRating' | 'language'>,
) {
  const t = botTranslator(botLocale(user.language));
  return {
    inline_keyboard: [
      [
        {
          text: `${user.notifyDailyQuestion ? '✅' : '⬜️'} ${t('bot.settings.daily')}`,
          callback_data: 'st:dq',
        },
      ],
      [
        {
          text: `${user.notifyStreakReminder ? '✅' : '⬜️'} ${t('bot.settings.streak')}`,
          callback_data: 'st:sr',
        },
      ],
      [
        {
          text: `${user.notifyRating ? '✅' : '⬜️'} ${t('bot.settings.rating')}`,
          callback_data: 'st:rt',
        },
      ],
    ],
  };
}

async function handleSettings(ctx: Context) {
  if (!ctx.from) return;
  const user = await accountFor(ctx.from);
  await db.user.update({ where: { id: user.id }, data: { botStarted: true } });
  await ctx.reply(botTranslator(botLocale(user.language))('bot.settings.ask'), {
    reply_markup: settingsKeyboard(user),
  });
}

async function handleSettingsToggle(ctx: Context, key: 'dq' | 'sr' | 'rt') {
  if (!ctx.from) return;
  const user = await accountFor(ctx.from);
  const updated = await db.user.update({
    where: { id: user.id },
    data:
      key === 'dq'
        ? { notifyDailyQuestion: !user.notifyDailyQuestion, botStarted: true }
        : key === 'sr'
          ? { notifyStreakReminder: !user.notifyStreakReminder, botStarted: true }
          : { notifyRating: !user.notifyRating, botStarted: true },
  });
  await ctx.answerCallbackQuery({
    text: botTranslator(botLocale(updated.language))('bot.settings.saved'),
  });
  await ctx.editMessageReplyMarkup({ reply_markup: settingsKeyboard(updated) });
}

/** Text and buttons of the question of the day (options in their stored order). */
export function dailyQuestionMessage(
  dateKey: string,
  question: { text: unknown; options: unknown },
  locale: Locale = 'uz',
) {
  const options = question.options as LocalizedText[];
  const text = [
    `<b>${botTranslator(locale)('bot.daily.title')}</b>`,
    '',
    escapeHtml(localize(question.text as LocalizedText, locale)),
    '',
    ...options.map(
      (option, index) => `${OPTION_LETTERS[index]}) ${escapeHtml(localize(option, locale))}`,
    ),
  ].join('\n');
  const reply_markup = {
    inline_keyboard: [
      options.map((_, index) => ({
        text: OPTION_LETTERS[index] ?? String(index + 1),
        callback_data: `dq:${dateKey}:${index}`,
      })),
    ],
  };
  return { text, reply_markup };
}

async function handleDailyAnswer(ctx: Context, dateKey: string, index: number) {
  const locale = await localeOf(ctx);
  const t = botTranslator(locale);
  const daily = await db.dailyQuestion.findUnique({
    where: { date: dateKeyToDate(dateKey) },
    select: { question: { select: { correctIndex: true, shortExplanation: true } } },
  });
  if (!daily) {
    await ctx.answerCallbackQuery({ text: t('bot.daily.gone') });
    return;
  }
  const { correctIndex, shortExplanation } = daily.question;
  const right = index === correctIndex;
  const explanation = localize(shortExplanation as LocalizedText, locale);
  const head = right
    ? t('bot.daily.right')
    : t('bot.daily.wrong', { letter: OPTION_LETTERS[correctIndex] ?? correctIndex + 1 });
  const text = `${head}\n${explanation}`;
  // Alerts are capped at 200 characters.
  await ctx.answerCallbackQuery({
    text: text.length > 200 ? `${text.slice(0, 197)}…` : text,
    show_alert: true,
  });
}

export function registerCommands(bot: Pick<Bot, 'command' | 'callbackQuery'>) {
  bot.command('battle', handleBattle);
  bot.command('stats', handleStats);
  bot.command('pro', handlePro);
  bot.command('feedback', handleFeedback);
  bot.command('settings', handleSettings);
  bot.callbackQuery(/^bt:new:([a-z0-9]{1,40})$/, (ctx) =>
    handleBattleCreate(ctx, ctx.match[1] ?? ''),
  );
  bot.callbackQuery(/^st:(dq|sr|rt)$/, (ctx) =>
    handleSettingsToggle(ctx, ctx.match[1] as 'dq' | 'sr' | 'rt'),
  );
  bot.callbackQuery(/^dq:(\d{4}-\d{2}-\d{2}):([0-3])$/, (ctx) =>
    handleDailyAnswer(ctx, ctx.match[1] ?? '', Number(ctx.match[2])),
  );
}

export { handleStart };
