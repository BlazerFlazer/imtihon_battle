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
  PRO_PLANS,
} from '@/lib/shared/constants';
import { formatDayUz, formatNumber, formatUzs } from '@/lib/shared/format';
import { localize, type LocalizedText } from '@/lib/shared/localized';
import { currentStreak, dateKeyToDate } from '@/lib/shared/progression';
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

async function accountFor(from: TelegramUser): Promise<User> {
  return upsertTelegramUser({
    telegramId: BigInt(from.id),
    firstName: from.first_name,
    lastName: from.last_name ?? null,
    username: from.username ?? null,
    photoUrl: null,
    languageCode: from.language_code ?? null,
  });
}

async function sendWelcome(ctx: Context) {
  await ctx.reply(
    [
      '<b>Imtihon Battle</b> — DTM va IELTSga doʻstlar bilan birga tayyorlaning.',
      '',
      '• Mavzular boʻyicha testlar va xatolar ustida ishlash',
      '• Jonli battlelar: 6 xonali kod bilan xonaga kiring',
      '• Haftalik reyting, seriya va nishonlar',
      '',
      'Buyruqlar: /battle — battle yaratish, /stats — statistikam, /pro — obuna, /settings — eslatmalar, /feedback — muallifga yozish.',
    ].join('\n'),
    { parse_mode: 'HTML', ...keyboard([miniAppButton('Ilovani ochish')]) },
  );
}

async function handleStart(ctx: Context, payload: string) {
  if (!ctx.from) return;
  const user = await accountFor(ctx.from);
  await db.user.update({ where: { id: user.id }, data: { botStarted: true } });

  const room = /^room_(\d{6})$/.exec(payload);
  if (room?.[1]) {
    await ctx.reply(`Battle xonasi <b>${formatBattleCode(room[1])}</b> sizni kutmoqda!`, {
      parse_mode: 'HTML',
      ...keyboard([miniAppButton('Battlega kirish', `room_${room[1]}`)]),
    });
    return;
  }
  await sendWelcome(ctx);
}

async function handleBattle(ctx: Context) {
  const catalog = await getCatalog();
  const rows = catalog.flatMap((exam) =>
    exam.subjects.map((subject) => [
      {
        text: `${localize(exam.title, 'uz')} · ${localize(subject.title, 'uz')}`,
        callback_data: `bt:new:${subject.id}`,
      },
    ]),
  );
  await ctx.reply('Qaysi fan boʻyicha battle oʻynaymiz?', {
    reply_markup: { inline_keyboard: rows },
  });
}

async function handleBattleCreate(ctx: Context, subjectId: string) {
  if (!ctx.from) return;
  const user = await accountFor(ctx.from);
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
    await ctx.reply(
      `Battle tayyor! Xona kodi: <b>${formatBattleCode(code)}</b>\nDoʻstlaringizga kodni yoki havolani yuboring, soʻng ilovada «Boshlash»ni bosing.`,
      {
        parse_mode: 'HTML',
        ...keyboard(
          [miniAppButton('Xonani ochish', `room_${code}`)],
          [
            inviteLink
              ? {
                  text: 'Doʻstlarni chaqirish',
                  url: `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent('Imtihon Battle: battlega qoʻshiling!')}`,
                }
              : null,
          ],
        ),
      },
    );
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    await ctx.answerCallbackQuery({ text: error.message, show_alert: true });
  }
}

async function handleStats(ctx: Context) {
  if (!ctx.from) return;
  const user = await db.user.findUnique({ where: { telegramId: BigInt(ctx.from.id) } });
  if (!user) {
    await ctx.reply('Hali statistika yoʻq. Ilovani ochib birinchi testni yeching!', {
      ...keyboard([miniAppButton('Ilovani ochish')]),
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
  const lines = [
    `<b>${escapeHtml(user.firstName)}</b>, sizning natijalaringiz:`,
    '',
    `Daraja: <b>${user.level}</b> (${formatNumber(user.xp)} XP)`,
    `Seriya: <b>${currentStreak(user.streak, user.lastActiveDate)} kun</b> (eng uzuni ${user.longestStreak})`,
    `Javoblar: ${formatNumber(total)}, aniqlik <b>${accuracy}%</b>`,
    `Haftalik reyting: ${places.week ? `<b>${places.week.rank}-oʻrin</b>` : 'hali yoʻq'}`,
    `Umumiy reyting: ${places.all ? `<b>${places.all.rank}-oʻrin</b>` : 'hali yoʻq'}`,
    `Nishonlar: ${badges} ta`,
    isProActive(user) && user.proUntil
      ? `PRO: ${formatDayUz(user.proUntil)} gacha`
      : 'Tarif: bepul',
  ];
  await ctx.reply(lines.join('\n'), {
    parse_mode: 'HTML',
    ...keyboard([miniAppButton('Profilni ochish', 'profile')]),
  });
}

async function handlePro(ctx: Context) {
  const prices = PRO_PLANS.map((plan) => `• ${plan.months} oy — ${formatUzs(plan.priceUzs)}`);
  await ctx.reply(
    [
      '<b>Imtihon Battle PRO</b>',
      '',
      `Bepul: kuniga ${FREE_DAILY_QUESTION_LIMIT} ta savol va asosiy mavzular.`,
      'PRO: cheksiz savollar, premium mavzular, toʻliq yechimlar va chuqur tahlil.',
      'Reytingdagi oʻrin pulga bogʻliq emas: PRO hech qanday XP bermaydi.',
      '',
      ...prices,
      '',
      'Toʻlov karta orqali: chek rasmini yuborasiz, admin tasdiqlaydi.',
    ].join('\n'),
    { parse_mode: 'HTML', ...keyboard([miniAppButton('PRO olish', 'pro')]) },
  );
}

async function handleFeedback(ctx: Context) {
  await ctx.reply(
    'Gʻoya bormi yoki xato topdingizmi? Loyiha muallifiga toʻgʻridan-toʻgʻri yozing — har bir xabar oʻqiladi.',
    keyboard([{ text: 'Muallifga yozish', url: AUTHOR_TELEGRAM_URL }]),
  );
}

function settingsKeyboard(user: Pick<User, 'notifyDailyQuestion' | 'notifyStreakReminder'>) {
  return {
    inline_keyboard: [
      [
        {
          text: `${user.notifyDailyQuestion ? '✅' : '⬜️'} Kun savoli (har kuni 09:00)`,
          callback_data: 'st:dq',
        },
      ],
      [
        {
          text: `${user.notifyStreakReminder ? '✅' : '⬜️'} Seriya eslatmasi (20:00)`,
          callback_data: 'st:sr',
        },
      ],
    ],
  };
}

async function handleSettings(ctx: Context) {
  if (!ctx.from) return;
  const user = await accountFor(ctx.from);
  await db.user.update({ where: { id: user.id }, data: { botStarted: true } });
  await ctx.reply('Qaysi xabarlarni olishni xohlaysiz?', {
    reply_markup: settingsKeyboard(user),
  });
}

async function handleSettingsToggle(ctx: Context, key: 'dq' | 'sr') {
  if (!ctx.from) return;
  const user = await accountFor(ctx.from);
  const updated = await db.user.update({
    where: { id: user.id },
    data:
      key === 'dq'
        ? { notifyDailyQuestion: !user.notifyDailyQuestion, botStarted: true }
        : { notifyStreakReminder: !user.notifyStreakReminder, botStarted: true },
  });
  await ctx.answerCallbackQuery({ text: 'Saqlandi' });
  await ctx.editMessageReplyMarkup({ reply_markup: settingsKeyboard(updated) });
}

/** Text and buttons of the question of the day (options in their stored order). */
export function dailyQuestionMessage(
  dateKey: string,
  question: { text: unknown; options: unknown },
) {
  const options = question.options as LocalizedText[];
  const text = [
    '<b>Kun savoli</b>',
    '',
    escapeHtml(localize(question.text as LocalizedText, 'uz')),
    '',
    ...options.map(
      (option, index) => `${OPTION_LETTERS[index]}) ${escapeHtml(localize(option, 'uz'))}`,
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
  const daily = await db.dailyQuestion.findUnique({
    where: { date: dateKeyToDate(dateKey) },
    select: { question: { select: { correctIndex: true, shortExplanation: true } } },
  });
  if (!daily) {
    await ctx.answerCallbackQuery({ text: 'Bu savol endi mavjud emas.' });
    return;
  }
  const { correctIndex, shortExplanation } = daily.question;
  const right = index === correctIndex;
  const explanation = localize(shortExplanation as LocalizedText, 'uz');
  const head = right
    ? 'Toʻgʻri! +bilim'
    : `Notoʻgʻri. Toʻgʻri javob: ${OPTION_LETTERS[correctIndex] ?? correctIndex + 1}`;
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
  bot.callbackQuery(/^st:(dq|sr)$/, (ctx) =>
    handleSettingsToggle(ctx, ctx.match[1] as 'dq' | 'sr'),
  );
  bot.callbackQuery(/^dq:(\d{4}-\d{2}-\d{2}):([0-3])$/, (ctx) =>
    handleDailyAnswer(ctx, ctx.match[1] ?? '', Number(ctx.match[2])),
  );
}

export { handleStart };
