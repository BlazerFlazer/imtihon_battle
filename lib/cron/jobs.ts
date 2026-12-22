import 'server-only';
import { botApi } from '@/lib/bot/api';
import { dailyQuestionMessage, miniAppButton } from '@/lib/bot/commands';
import { botLocale, botTranslator } from '@/lib/bot/i18n';
import { db } from '@/lib/db';
import { tashkentDateKey } from '@/lib/shared/format';
import { dateKeyToDate, shiftDateKey, tashkentWeekStartKey } from '@/lib/shared/progression';
import {
  TOURNAMENT_REMINDER_PLACES,
  freshStart,
  monthGoal,
  nearTopTen,
  previousMonthRange,
} from '@/lib/shared/reminders';
import { broadcast, type BroadcastResult } from './broadcast';

const recipientSelect = {
  id: true,
  telegramId: true,
  streak: true,
  firstName: true,
  language: true,
} as const;

/** Today's question: picked once (not repeated within 60 days), then sent to subscribers. */
export async function sendDailyQuestion(
  now = new Date(),
): Promise<BroadcastResult & { skipped?: string }> {
  const dateKey = tashkentDateKey(now);
  const date = dateKeyToDate(dateKey);
  let daily = await db.dailyQuestion.findUnique({ where: { date } });
  if (daily?.sentAt)
    return { sent: 0, failed: 0, blocked: 0, remaining: 0, skipped: 'already sent' };

  if (!daily) {
    const recent = await db.dailyQuestion.findMany({
      where: { date: { gte: dateKeyToDate(shiftDateKey(dateKey, -60)) } },
      select: { questionId: true },
    });
    const candidates = await db.question.findMany({
      where: {
        isPublished: true,
        isPremium: false,
        imageUrl: null,
        id: { notIn: recent.map((row) => row.questionId) },
        topic: { isPublished: true, isPremium: false },
      },
      select: { id: true },
    });
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (!pick) return { sent: 0, failed: 0, blocked: 0, remaining: 0, skipped: 'no questions' };
    daily = await db.dailyQuestion.upsert({
      where: { date },
      create: { date, questionId: pick.id },
      update: {},
    });
  }

  const question = await db.question.findUniqueOrThrow({
    where: { id: daily.questionId },
    select: { text: true, options: true },
  });
  // Built once per language: each subscriber gets the question in their own.
  const messages = new Map<string, ReturnType<typeof dailyQuestionMessage>>();
  const messageFor = (language: string) => {
    const locale = botLocale(language);
    let message = messages.get(locale);
    if (!message) {
      message = dailyQuestionMessage(dateKey, question, locale);
      messages.set(locale, message);
    }
    return message;
  };
  // Marked first: a second cron call must not send the same question twice.
  await db.dailyQuestion.update({ where: { date }, data: { sentAt: now } });

  const recipients = await db.user.findMany({
    where: { botStarted: true, notifyDailyQuestion: true, isBanned: false },
    select: recipientSelect,
  });
  return broadcast(recipients, (user) => {
    const message = messageFor(user.language);
    return botApi().sendMessage(user.telegramId.toString(), message.text, {
      parse_mode: 'HTML',
      reply_markup: message.reply_markup,
    });
  });
}

/** Evening nudge (19:00 Tashkent) for everyone who has not kept their streak going today. */
export async function sendStreakReminders(now = new Date()): Promise<BroadcastResult> {
  const yesterday = dateKeyToDate(shiftDateKey(tashkentDateKey(now), -1));
  const recipients = await db.user.findMany({
    where: {
      botStarted: true,
      notifyStreakReminder: true,
      isBanned: false,
      streak: { gt: 0 },
      lastActiveDate: yesterday,
    },
    select: recipientSelect,
  });
  return broadcast(recipients, (user) => {
    const t = botTranslator(botLocale(user.language));
    const button = miniAppButton(t('bot.practice'), 'practice');
    return botApi().sendMessage(
      user.telegramId.toString(),
      t('bot.streakReminder', { name: user.firstName, streak: user.streak }),
      button ? { reply_markup: { inline_keyboard: [[button]] } } : {},
    );
  });
}

const ratingRecipient = { botStarted: true, notifyRating: true, isBanned: false } as const;
const ratingFlags = { botStarted: true, notifyRating: true } as const;

/**
 * Sunday 21:00 Tashkent, three hours before the weekly ranking closes: players in 11th to 20th
 * place hear how much XP takes them into the top 10.
 */
export async function sendTournamentReminders(now = new Date()): Promise<BroadcastResult> {
  const rows = await db.weeklyXp.findMany({
    where: {
      weekStart: dateKeyToDate(tashkentWeekStartKey(now)),
      xp: { gt: 0 },
      user: { isBanned: false },
    },
    orderBy: [{ xp: 'desc' }, { userId: 'asc' }],
    take: TOURNAMENT_REMINDER_PLACES.to,
    select: { xp: true, user: { select: { ...recipientSelect, ...ratingFlags } } },
  });
  const recipients = nearTopTen(rows)
    .filter(({ row }) => row.user.botStarted && row.user.notifyRating)
    .map(({ row, place, gap }) => ({ ...row.user, place, gap }));
  return broadcast(recipients, (user) => {
    const t = botTranslator(botLocale(user.language));
    const button = miniAppButton(t('bot.openRating'), 'leaderboard');
    return botApi().sendMessage(
      user.telegramId.toString(),
      t('bot.tournament', { name: user.firstName, place: user.place, gap: user.gap }),
      button ? { reply_markup: { inline_keyboard: [[button]] } } : {},
    );
  });
}

/** How long a player stays on the Monday list after their last active day. */
const FRESH_START_ACTIVE_DAYS = 30;

/**
 * 10:00 Tashkent every day; does something only on a Monday ("new week, the ranking starts from
 * zero") and on the 1st (last month's numbers and a goal for the new one). On a day that is both,
 * a player with last month's numbers gets the month message only.
 */
export async function sendFreshStart(
  now = new Date(),
): Promise<BroadcastResult & { skipped?: string }> {
  const today = tashkentDateKey(now);
  const kind = freshStart(today);
  if (!kind.week && !kind.month) {
    return { sent: 0, failed: 0, blocked: 0, remaining: 0, skipped: 'not a new week or month' };
  }

  const months = new Map<string, { questions: number; correct: number }>();
  if (kind.month) {
    const range = previousMonthRange(today);
    const where = { createdAt: { gte: range.from, lt: range.to }, user: ratingRecipient };
    const [all, correct] = await Promise.all([
      db.answer.groupBy({ by: ['userId'], where, _count: { _all: true } }),
      db.answer.groupBy({
        by: ['userId'],
        where: { ...where, isCorrect: true },
        _count: { _all: true },
      }),
    ]);
    const right = new Map(correct.map((row) => [row.userId, row._count._all]));
    for (const row of all) {
      months.set(row.userId, { questions: row._count._all, correct: right.get(row.userId) ?? 0 });
    }
  }

  const weekly = kind.week
    ? await db.user.findMany({
        where: {
          ...ratingRecipient,
          lastActiveDate: { gte: dateKeyToDate(shiftDateKey(today, -FRESH_START_ACTIVE_DAYS)) },
        },
        select: recipientSelect,
      })
    : [];
  const monthly = months.size
    ? await db.user.findMany({
        where: { ...ratingRecipient, id: { in: [...months.keys()] } },
        select: recipientSelect,
      })
    : [];
  const monthIds = new Set(monthly.map((user) => user.id));
  const recipients = [...monthly, ...weekly.filter((user) => !monthIds.has(user.id))];

  return broadcast(recipients, (user) => {
    const t = botTranslator(botLocale(user.language));
    const month = months.get(user.id);
    const text = month
      ? t('bot.newMonth', {
          name: user.firstName,
          questions: month.questions,
          accuracy: Math.round((month.correct / Math.max(1, month.questions)) * 100),
          goal: monthGoal(month.questions),
        })
      : t('bot.newWeek', { name: user.firstName });
    const button = month
      ? miniAppButton(t('bot.practice'), 'practice')
      : miniAppButton(t('bot.openRating'), 'leaderboard');
    return botApi().sendMessage(
      user.telegramId.toString(),
      text,
      button ? { reply_markup: { inline_keyboard: [[button]] } } : {},
    );
  });
}
