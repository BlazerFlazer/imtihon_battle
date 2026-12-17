import 'server-only';
import { botApi } from '@/lib/bot/api';
import { dailyQuestionMessage, miniAppButton } from '@/lib/bot/commands';
import { botLocale, botTranslator } from '@/lib/bot/i18n';
import { db } from '@/lib/db';
import { tashkentDateKey } from '@/lib/shared/format';
import { dateKeyToDate, shiftDateKey } from '@/lib/shared/progression';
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

/** Evening nudge for everyone whose streak ends tonight unless they practise today. */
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
