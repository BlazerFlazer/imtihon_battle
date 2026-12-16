import { randomUUID } from 'node:crypto';
import type { Prisma, PrismaClient } from '../../lib/db/generated/client';
import {
  BATTLE_BASE_POINTS,
  BATTLE_MAX_SPEED_BONUS,
  BATTLE_QUESTION_TIME_MS,
  PRO_DAYS_PER_MONTH,
  PRO_PLANS,
  TEST_QUESTION_COUNT,
  FREE_DAILY_QUESTION_LIMIT,
} from '../../lib/shared/constants';
import { tashkentDateKey } from '../../lib/shared/format';
import {
  battleXp,
  dateKeyToDate,
  levelForXp,
  practiceAnswerXp,
  tashkentWeekStartKey,
} from '../../lib/shared/progression';

/** Demo accounts use Telegram ids far above real ones, so they never collide. */
export const DEMO_TELEGRAM_ID_FROM = 900_000_000_001n;
export const DEMO_USER_COUNT = 30;
const HISTORY_DAYS = 42;
const TASHKENT_UTC_OFFSET_HOURS = 5;

const names: [string, string][] = [
  ['Madina', 'Karimova'],
  ['Jasur', 'Toʻxtayev'],
  ['Sardor', 'Aliyev'],
  ['Dilnoza', 'Yusupova'],
  ['Bekzod', 'Rahimov'],
  ['Nilufar', 'Ismoilova'],
  ['Otabek', 'Nazarov'],
  ['Shahzoda', 'Qodirova'],
  ['Javohir', 'Ergashev'],
  ['Malika', 'Saidova'],
  ['Akmal', 'Xolmatov'],
  ['Zarina', 'Abdullayeva'],
  ['Doniyor', 'Murodov'],
  ['Sevara', 'Tursunova'],
  ['Islom', 'Hasanov'],
  ['Mohira', 'Sobirova'],
  ['Ulugʻbek', 'Mirzayev'],
  ['Kamola', 'Raximova'],
  ['Sherzod', 'Umarov'],
  ['Gulnora', 'Ahmedova'],
  ['Azizbek', 'Qosimov'],
  ['Laylo', 'Shukurova'],
  ['Temur', 'Jurayev'],
  ['Feruza', 'Olimova'],
  ['Behruz', 'Normatov'],
  ['Oydin', 'Valiyeva'],
  ['Diyorbek', 'Sultonov'],
  ['Munisa', 'Haydarova'],
  ['Asadbek', 'Yoqubov'],
  ['Rayhona', 'Islomova'],
];

const reportMessages = [
  { reason: 'TYPO' as const, message: 'Shartda imlo xatosi bor.' },
  {
    reason: 'UNCLEAR' as const,
    message: 'Savol biroz tushunarsiz yozilgan, qaysi birlikda javob kerakligi aniq emas.',
  },
  { reason: 'WRONG_ANSWER' as const, message: 'Menimcha, toʻgʻri javob boshqa variant.' },
];

/** Small deterministic PRNG so every seed run produces the same demo world. */
function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;
const between = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
const pick = <T>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)] as T;
function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy;
}

interface CatalogQuestion {
  id: string;
  correctIndex: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}
interface CatalogTopic {
  id: string;
  subjectId: string;
  examSlug: string;
  isPremium: boolean;
  questions: CatalogQuestion[];
}

interface UserAggregate {
  id: string;
  xp: number;
  rankedXp: number;
  activeDays: Set<string>;
  weekly: Map<string, number>;
  daily: Map<string, number>;
  topicStats: Map<
    string,
    { correct: number; total: number; lastWrongAt: Date | null; lastAnsweredAt: Date }
  >;
  totalCorrect: number;
  correctHundredAt: Date | null;
  firstTestAt: Date | null;
  perfectTestAt: Date | null;
  firstWinAt: Date | null;
  lastActivityAt: Date | null;
}

/** Tashkent wall-clock time on a given calendar day, as a UTC Date. */
function tashkentTime(dayKey: string, hour: number, minute: number): Date {
  const [y, m, d] = dayKey.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d, hour - TASHKENT_UTC_OFFSET_HOURS, minute));
}

function dayKeyDaysAgo(todayKey: string, daysAgo: number): string {
  const date = dateKeyToDate(todayKey);
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function streaksFor(activeDays: Set<string>, todayKey: string) {
  const startOffset = activeDays.has(todayKey) ? 0 : 1;
  let current = 0;
  while (activeDays.has(dayKeyDaysAgo(todayKey, startOffset + current))) current += 1;

  let longest = 0;
  let run = 0;
  for (let i = HISTORY_DAYS; i >= 0; i -= 1) {
    run = activeDays.has(dayKeyDaysAgo(todayKey, i)) ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return { current, longest };
}

async function chunkedCreateMany<T>(
  rows: T[],
  insert: (chunk: T[]) => Promise<unknown>,
  size = 1000,
) {
  for (let i = 0; i < rows.length; i += size) await insert(rows.slice(i, i + size));
}

export async function seedDemoWorld(db: PrismaClient, adminId: string | null) {
  const rng = mulberry32(20261214);
  const now = new Date();
  const todayKey = tashkentDateKey(now);
  const tashkentHourNow = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tashkent',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(now),
  );

  // Re-seeding replaces the demo world; cascades remove their answers, battles and the rest.
  await db.user.deleteMany({
    where: {
      telegramId: {
        gte: DEMO_TELEGRAM_ID_FROM,
        lt: DEMO_TELEGRAM_ID_FROM + BigInt(DEMO_USER_COUNT),
      },
    },
  });

  // Explicit ordering keeps the PRNG draws, and so the demo world, identical between runs.
  const topicsRaw = await db.topic.findMany({
    orderBy: [
      { subject: { exam: { order: 'asc' } } },
      { subject: { order: 'asc' } },
      { order: 'asc' },
    ],
    include: {
      subject: { include: { exam: true } },
      questions: {
        where: { isPublished: true },
        orderBy: { externalId: 'asc' },
        select: { id: true, correctIndex: true, difficulty: true },
      },
    },
  });
  const topics: CatalogTopic[] = topicsRaw.map((topic) => ({
    id: topic.id,
    subjectId: topic.subjectId,
    examSlug: topic.subject.exam.slug,
    isPremium: topic.isPremium,
    questions: topic.questions,
  }));
  const badgeIds = new Map(
    (await db.badge.findMany({ orderBy: { order: 'asc' } })).map((badge) => [badge.code, badge.id]),
  );

  const attempts: Prisma.TestAttemptCreateManyInput[] = [];
  const answers: Prisma.AnswerCreateManyInput[] = [];
  const aggregates: UserAggregate[] = [];
  const profiles: { skill: number; isPro: boolean }[] = [];

  // ── Users and their practice history ──────────────────────────────
  for (let index = 0; index < DEMO_USER_COUNT; index += 1) {
    const [firstName, lastName] = names[index] as [string, string];
    const isPro = index % 5 === 0;
    const skill = 0.5 + rng() * 0.42;
    const activity = 0.35 + rng() * 0.6;
    const focus = pick(rng, ['dtm', 'ielts', 'both'] as const);
    const forcedStreak = between(rng, 0, 24);
    const firstDay = Math.max(forcedStreak, between(rng, 14, HISTORY_DAYS));

    const user = await db.user.create({
      data: {
        telegramId: DEMO_TELEGRAM_ID_FROM + BigInt(index),
        username: `demo_${firstName.toLowerCase().replace(/[^a-z]/g, '')}${index + 1}`,
        firstName,
        lastName,
        language: rng() < 0.75 ? 'uz' : 'ru',
        proUntil: isPro ? new Date(now.getTime() + between(rng, 5, 60) * 86_400_000) : null,
        botStarted: rng() < 0.8,
        notifyDailyQuestion: rng() < 0.4,
        createdAt: tashkentTime(dayKeyDaysAgo(todayKey, firstDay + between(rng, 0, 5)), 10, 0),
      },
    });
    profiles.push({ skill, isPro });

    const aggregate: UserAggregate = {
      id: user.id,
      xp: 0,
      rankedXp: 0,
      activeDays: new Set(),
      weekly: new Map(),
      daily: new Map(),
      topicStats: new Map(),
      totalCorrect: 0,
      correctHundredAt: null,
      firstTestAt: null,
      perfectTestAt: null,
      firstWinAt: null,
      lastActivityAt: null,
    };
    aggregates.push(aggregate);

    const availableTopics = topics.filter(
      (topic) => (isPro || !topic.isPremium) && (focus === 'both' || topic.examSlug === focus),
    );
    const topicAffinity = new Map(availableTopics.map((topic) => [topic.id, (rng() - 0.5) * 0.35]));

    for (let daysAgo = firstDay; daysAgo >= 0; daysAgo -= 1) {
      const inStreak = daysAgo < forcedStreak;
      if (!inStreak && rng() > activity) continue;
      const dayKey = dayKeyDaysAgo(todayKey, daysAgo);
      const latestHour = daysAgo === 0 ? tashkentHourNow - 2 : 22;
      if (latestHour < 8) continue;

      const plannedAttempts = isPro ? between(rng, 1, 3) : 1;
      let hour = between(rng, 8, Math.max(8, latestHour - plannedAttempts));

      for (let a = 0; a < plannedAttempts; a += 1) {
        const usedToday = aggregate.daily.get(dayKey) ?? 0;
        // Free accounts stop at the daily limit, sometimes with a half-finished second test.
        const remaining = isPro ? Infinity : FREE_DAILY_QUESTION_LIMIT - usedToday;
        if (remaining <= 0) break;
        const topic = pick(rng, availableTopics);
        const questionCount = Math.min(TEST_QUESTION_COUNT, remaining);
        const questions = shuffle(rng, topic.questions).slice(0, TEST_QUESTION_COUNT);
        const attemptId = randomUUID();
        const startedAt = tashkentTime(dayKey, Math.min(hour, latestHour), between(rng, 0, 50));
        let cursor = startedAt.getTime();
        let correctCount = 0;
        let xpEarned = 0;

        for (const question of questions.slice(0, questionCount)) {
          const difficultyShift =
            question.difficulty === 'EASY' ? 0.1 : question.difficulty === 'HARD' ? -0.15 : 0;
          const chance = Math.min(
            0.97,
            Math.max(0.15, skill + difficultyShift + (topicAffinity.get(topic.id) ?? 0)),
          );
          const isCorrect = rng() < chance;
          const wrongOptions = [0, 1, 2, 3].filter((option) => option !== question.correctIndex);
          const selectedIndex = isCorrect ? question.correctIndex : pick(rng, wrongOptions);
          const timeMs = between(rng, 6_000, 70_000);
          cursor += timeMs;
          const createdAt = new Date(cursor);

          const before = aggregate.daily.get(dayKey) ?? 0;
          const { xp, rankedXp } = practiceAnswerXp(isCorrect, before);
          aggregate.daily.set(dayKey, before + 1);
          aggregate.xp += xp;
          aggregate.rankedXp += rankedXp;
          const weekKey = tashkentWeekStartKey(createdAt);
          aggregate.weekly.set(weekKey, (aggregate.weekly.get(weekKey) ?? 0) + rankedXp);
          xpEarned += xp;

          if (isCorrect) {
            correctCount += 1;
            aggregate.totalCorrect += 1;
            if (aggregate.totalCorrect === 100) aggregate.correctHundredAt = createdAt;
          }
          const stat = aggregate.topicStats.get(topic.id) ?? {
            correct: 0,
            total: 0,
            lastWrongAt: null,
            lastAnsweredAt: createdAt,
          };
          stat.total += 1;
          if (isCorrect) stat.correct += 1;
          else stat.lastWrongAt = createdAt;
          stat.lastAnsweredAt = createdAt;
          aggregate.topicStats.set(topic.id, stat);

          answers.push({
            userId: user.id,
            questionId: question.id,
            attemptId,
            selectedIndex,
            isCorrect,
            timeMs,
            xpAwarded: xp,
            createdAt,
          });
        }

        const finished = questionCount === TEST_QUESTION_COUNT;
        const finishedAt = finished ? new Date(cursor) : null;
        attempts.push({
          id: attemptId,
          userId: user.id,
          topicId: topic.id,
          mode: 'TOPIC',
          questionIds: questions.map((question) => question.id),
          timerEnabled: rng() < 0.3,
          correctCount,
          answeredCount: questionCount,
          xpEarned,
          startedAt,
          finishedAt,
        });
        if (finishedAt) {
          aggregate.firstTestAt ??= finishedAt;
          if (correctCount === TEST_QUESTION_COUNT) aggregate.perfectTestAt ??= finishedAt;
        }
        aggregate.activeDays.add(dayKey);
        aggregate.lastActivityAt = new Date(cursor);
        hour += 1;
      }
    }
  }

  await chunkedCreateMany(attempts, (chunk) => db.testAttempt.createMany({ data: chunk }));
  await chunkedCreateMany(answers, (chunk) => db.answer.createMany({ data: chunk }));

  // ── Finished battles ──────────────────────────────────────────────
  const subjects = [...new Set(topics.map((topic) => topic.subjectId))];
  const usedCodes = new Set(
    (await db.battle.findMany({ select: { code: true } })).map((b) => b.code),
  );
  const battleAnswers: Prisma.BattleAnswerCreateManyInput[] = [];
  let battleCount = 0;

  for (let b = 0; b < 10; b += 1) {
    const daysAgo = between(rng, 0, 13);
    const dayKey = dayKeyDaysAgo(todayKey, daysAgo);
    const hour = daysAgo === 0 ? Math.min(tashkentHourNow - 2, 20) : between(rng, 10, 20);
    if (hour < 8) continue;

    const subjectId = pick(rng, subjects);
    const subjectTopics = topics.filter((topic) => topic.subjectId === subjectId);
    const singleTopic = rng() < 0.5 ? pick(rng, subjectTopics) : null;
    const pool = (singleTopic ? [singleTopic] : subjectTopics).flatMap((topic) => topic.questions);
    const questionCount = Math.min(pool.length, pick(rng, [5, 8, 10]));
    const questions = shuffle(rng, pool).slice(0, questionCount);
    const players = shuffle(
      rng,
      aggregates.map((_, i) => i),
    ).slice(0, between(rng, 5, 14));
    const hostIndex = players[0] as number;

    let code: string;
    do code = String(between(rng, 100_000, 999_999));
    while (usedCodes.has(code));
    usedCodes.add(code);

    const startedAt = tashkentTime(dayKey, hour, between(rng, 0, 40));
    const finishedAt = new Date(
      startedAt.getTime() + questionCount * (BATTLE_QUESTION_TIME_MS + 6_000),
    );
    const battle = await db.battle.create({
      data: {
        code,
        hostId: (aggregates[hostIndex] as UserAggregate).id,
        subjectId,
        topicId: singleTopic?.id ?? null,
        status: 'FINISHED',
        questionCount,
        questionIds: questions.map((question) => question.id),
        currentIndex: questionCount - 1,
        createdAt: new Date(startedAt.getTime() - 3 * 60_000),
        startedAt,
        finishedAt,
      },
    });
    battleCount += 1;

    const results = players.map((playerIndex) => {
      const aggregate = aggregates[playerIndex] as UserAggregate;
      const { skill } = profiles[playerIndex] as { skill: number };
      let score = 0;
      let correctCount = 0;
      questions.forEach((question, questionIndex) => {
        if (rng() < 0.05) return; // did not answer in time
        const isCorrect = rng() < skill;
        const timeMs = between(rng, 1_500, BATTLE_QUESTION_TIME_MS - 500);
        const points = isCorrect
          ? BATTLE_BASE_POINTS +
            Math.round(BATTLE_MAX_SPEED_BONUS * (1 - timeMs / BATTLE_QUESTION_TIME_MS))
          : 0;
        score += points;
        if (isCorrect) correctCount += 1;
        const wrongOptions = [0, 1, 2, 3].filter((option) => option !== question.correctIndex);
        battleAnswers.push({
          battleId: battle.id,
          userId: aggregate.id,
          questionId: question.id,
          questionIndex,
          selectedIndex: isCorrect ? question.correctIndex : pick(rng, wrongOptions),
          isCorrect,
          points,
          timeMs,
          createdAt: new Date(
            startedAt.getTime() + questionIndex * (BATTLE_QUESTION_TIME_MS + 6_000) + timeMs,
          ),
        });
      });
      return { playerIndex, aggregate, score, correctCount };
    });

    results.sort((a, b) => b.score - a.score);
    await db.battlePlayer.createMany({
      data: results.map((result, place) => ({
        battleId: battle.id,
        userId: result.aggregate.id,
        score: result.score,
        correctCount: result.correctCount,
        rank: place + 1,
        joinedAt: new Date(startedAt.getTime() - between(rng, 30, 170) * 1000),
      })),
    });

    results.forEach((result, place) => {
      const { xp, rankedXp } = battleXp(result.score, place + 1, results.length);
      result.aggregate.xp += xp;
      result.aggregate.rankedXp += rankedXp;
      const weekKey = tashkentWeekStartKey(finishedAt);
      result.aggregate.weekly.set(weekKey, (result.aggregate.weekly.get(weekKey) ?? 0) + rankedXp);
      result.aggregate.activeDays.add(dayKey);
      if (!result.aggregate.lastActivityAt || result.aggregate.lastActivityAt < finishedAt) {
        result.aggregate.lastActivityAt = finishedAt;
      }
      if (place === 0) result.aggregate.firstWinAt ??= finishedAt;
    });
  }
  await chunkedCreateMany(battleAnswers, (chunk) => db.battleAnswer.createMany({ data: chunk }));

  // ── Totals, streaks, usage, stats, badges ─────────────────────────
  const userBadges: Prisma.UserBadgeCreateManyInput[] = [];
  const award = (userId: string, code: string, at: Date | null) => {
    const badgeId = badgeIds.get(code);
    if (badgeId && at) userBadges.push({ userId, badgeId, awardedAt: at, seenAt: at });
  };

  for (const [index, aggregate] of aggregates.entries()) {
    const { current, longest } = streaksFor(aggregate.activeDays, todayKey);
    const lastActiveKey = [...aggregate.activeDays].sort().at(-1);
    const onlineNow = index < 4 && aggregate.activeDays.has(todayKey);

    await db.user.update({
      where: { id: aggregate.id },
      data: {
        xp: aggregate.xp,
        level: levelForXp(aggregate.xp),
        rankedXp: aggregate.rankedXp,
        streak: current,
        longestStreak: longest,
        lastActiveDate: lastActiveKey ? dateKeyToDate(lastActiveKey) : null,
        lastSeenAt: onlineNow
          ? new Date(now.getTime() - between(rng, 20, 170) * 1000)
          : aggregate.lastActivityAt,
      },
    });

    await db.dailyUsage.createMany({
      data: [...aggregate.daily].map(([dayKey, count]) => ({
        userId: aggregate.id,
        date: dateKeyToDate(dayKey),
        count,
      })),
    });
    await db.weeklyXp.createMany({
      data: [...aggregate.weekly]
        .filter(([, xp]) => xp > 0)
        .map(([weekKey, xp]) => ({ userId: aggregate.id, weekStart: dateKeyToDate(weekKey), xp })),
    });
    await db.topicStat.createMany({
      data: [...aggregate.topicStats].map(([topicId, stat]) => ({
        userId: aggregate.id,
        topicId,
        ...stat,
      })),
    });

    award(aggregate.id, 'FIRST_TEST', aggregate.firstTestAt);
    award(aggregate.id, 'PERFECT_TEST', aggregate.perfectTestAt);
    award(aggregate.id, 'CORRECT_100', aggregate.correctHundredAt);
    award(aggregate.id, 'FIRST_WIN', aggregate.firstWinAt);
    if (longest >= 7) award(aggregate.id, 'STREAK_7', aggregate.lastActivityAt);
    if (longest >= 30) award(aggregate.id, 'STREAK_30', aggregate.lastActivityAt);
  }
  await db.userBadge.createMany({ data: userBadges });

  // ── Friends, payments, reports ────────────────────────────────────
  const friendships = new Map<string, Prisma.FriendshipCreateManyInput>();
  for (const aggregate of aggregates) {
    for (const friend of shuffle(rng, aggregates).slice(0, between(rng, 2, 5))) {
      if (friend.id === aggregate.id) continue;
      friendships.set(`${aggregate.id}:${friend.id}`, {
        userId: aggregate.id,
        friendId: friend.id,
      });
      friendships.set(`${friend.id}:${aggregate.id}`, {
        userId: friend.id,
        friendId: aggregate.id,
      });
    }
  }
  await db.friendship.createMany({ data: [...friendships.values()] });

  const proUsers = await db.user.findMany({
    where: { id: { in: aggregates.map((a) => a.id) }, proUntil: { not: null } },
    select: { id: true, proUntil: true },
  });
  await db.paymentRequest.createMany({
    data: proUsers.map((user) => {
      const plan = pick(rng, PRO_PLANS);
      const approvedAt = new Date(
        (user.proUntil as Date).getTime() - plan.months * PRO_DAYS_PER_MONTH * 86_400_000,
      );
      return {
        userId: user.id,
        plan: plan.id,
        months: plan.months,
        amount: plan.priceUzs,
        provider: 'MANUAL_CARD' as const,
        status: 'APPROVED' as const,
        reviewedById: adminId,
        reviewedAt: approvedAt,
        createdAt: new Date(approvedAt.getTime() - between(rng, 10, 120) * 60_000),
      };
    }),
  });

  const reportedQuestions = shuffle(
    rng,
    topics.flatMap((topic) => topic.questions),
  ).slice(0, reportMessages.length);
  await db.questionReport.createMany({
    data: reportedQuestions.map((question, i) => ({
      questionId: question.id,
      userId: (aggregates[i + 5] as UserAggregate).id,
      reason: (reportMessages[i] as (typeof reportMessages)[number]).reason,
      message: (reportMessages[i] as (typeof reportMessages)[number]).message,
      createdAt: new Date(now.getTime() - between(rng, 1, 72) * 3_600_000),
    })),
  });

  return {
    users: aggregates.length,
    attempts: attempts.length,
    answers: answers.length,
    battles: battleCount,
    battleAnswers: battleAnswers.length,
    awardedBadges: userBadges.length,
    friendships: friendships.size,
  };
}
