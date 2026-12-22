import 'server-only';
import { after } from 'next/server';
import { randomInt } from 'node:crypto';
import { ApiError, forbidden, notFound } from '@/lib/api/errors';
import { isProActive } from '@/lib/auth/users';
import { db, Prisma, type User } from '@/lib/db';
import { optionOrder, toDisplayIndex, toOriginalIndex } from '@/lib/practice/shuffle';
import { activeToday, grantBadges, touchStreak } from '@/lib/progress/achievements';
import { bumpDailyGoal, completeOnboardingStep } from '@/lib/progress/habits';
import { rollBattleRewards } from '@/lib/progress/rewards';
import { grantTitles, isNightInTashkent } from '@/lib/progress/titles';
import { notifyBattleLeavers } from './notify';
import {
  BATTLE_FALLBACK_GRACE_MS,
  BATTLE_MAX_PLAYERS,
  BATTLE_MIN_QUESTIONS,
  BATTLE_QUESTION_LEAD_MS,
  BATTLE_QUESTION_TIME_MS,
  BATTLE_TITLE_MAX_LENGTH,
  BATTLE_RANKED_MIN_PLAYERS,
  BATTLE_REVEAL_MS,
  BATTLE_START_LEAD_MS,
} from '@/lib/shared/constants';
import {
  battleDisplayName,
  battlePhase,
  battlePoints,
  comboMultiplier,
  comboRun,
  rankPlayers,
  type BattleAnswerAccepted,
  type BattleCreated,
  type BattlePlayerView,
  type BattleQuestionView,
  type BattleReveal,
  type BattleSnapshot,
  type LeaderboardEntry,
} from '@/lib/shared/battle';
import type { LocalizedText } from '@/lib/shared/localized';
import { battleXp, levelForXp, tashkentWeekStartKey } from '@/lib/shared/progression';
import { publishBattleEvents } from './realtime';

const playerUser = {
  select: { id: true, firstName: true, lastName: true, photoUrl: true, proUntil: true },
} as const;

const snapshotInclude = {
  subject: { select: { title: true } },
  topic: { select: { title: true } },
  host: { select: { firstName: true, lastName: true } },
  players: { orderBy: { joinedAt: 'asc' }, include: { user: playerUser } },
} satisfies Prisma.BattleInclude;

type BattleWithPlayers = Prisma.BattleGetPayload<{ include: typeof snapshotInclude }>;
type PlayerRow = BattleWithPlayers['players'][number];

const questionSelect = {
  id: true,
  topicId: true,
  text: true,
  imageUrl: true,
  options: true,
  correctIndex: true,
  shortExplanation: true,
} as const;
type QuestionRow = Prisma.QuestionGetPayload<{ select: typeof questionSelect }>;

/** Same option order for every player of a battle; different between battles. */
const orderFor = (battleId: string, questionId: string) =>
  optionOrder(`battle:${battleId}`, questionId);

/** Premium questions stay out of battles: battles are free for everyone. */
function eligibleQuestions(subjectId: string, topicId: string | null): Prisma.QuestionWhereInput {
  return {
    isPublished: true,
    isPremium: false,
    topic: { isPublished: true, subjectId, ...(topicId ? { id: topicId } : {}) },
  };
}

/**
 * How many questions a battle can draw from each topic (published, not PRO-only). The builder
 * caps its question count with these, so the preview never promises more than there is.
 */
export async function battleQuestionCounts(): Promise<Map<string, number>> {
  const rows = await db.question.groupBy({
    by: ['topicId'],
    where: { isPublished: true, isPremium: false, topic: { isPublished: true } },
    _count: { _all: true },
  });
  return new Map(rows.map((row) => [row.topicId, row._count._all]));
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

function toPlayerView(player: PlayerRow, hostId: string): BattlePlayerView {
  return {
    userId: player.userId,
    name: battleDisplayName(player.user.firstName, player.user.lastName),
    photoUrl: player.user.photoUrl,
    isPro: isProActive(player.user),
    isHost: player.userId === hostId,
  };
}

function toQuestionView(
  battle: Pick<BattleWithPlayers, 'id' | 'questionIds' | 'questionStartedAt' | 'deadline'>,
  question: QuestionRow,
  index: number,
): BattleQuestionView {
  const options = question.options as LocalizedText[];
  const order = orderFor(battle.id, question.id);
  return {
    index,
    total: battle.questionIds.length,
    text: question.text as LocalizedText,
    imageUrl: question.imageUrl,
    options: order.map((original) => options[original] as LocalizedText),
    startsAt: (battle.questionStartedAt ?? new Date()).toISOString(),
    deadline: (battle.deadline ?? new Date()).toISOString(),
  };
}

async function loadQuestion(id: string | undefined): Promise<QuestionRow | null> {
  if (!id) return null;
  return db.question.findUnique({ where: { id }, select: questionSelect });
}

async function buildReveal(battleId: string, question: QuestionRow, index: number) {
  const order = orderFor(battleId, question.id);
  const groups = await db.battleAnswer.groupBy({
    by: ['selectedIndex'],
    where: { battleId, questionIndex: index },
    _count: { _all: true },
  });
  const counts = order.map(() => 0);
  for (const group of groups) {
    const display = toDisplayIndex(order, group.selectedIndex);
    counts[display] = group._count._all;
  }
  const reveal: BattleReveal = {
    index,
    correctIndex: toDisplayIndex(order, question.correctIndex),
    counts,
    explanation: (question.shortExplanation as LocalizedText | null) ?? null,
  };
  return reveal;
}

async function buildLeaderboard(battle: BattleWithPlayers): Promise<LeaderboardEntry[]> {
  const last =
    battle.revealedIndex >= 0
      ? await db.battleAnswer.findMany({
          where: { battleId: battle.id, questionIndex: battle.revealedIndex },
          select: { userId: true, points: true, isCorrect: true },
        })
      : [];
  const lastByUser = new Map(last.map((answer) => [answer.userId, answer]));
  // Each player's correct answers so far, for the combo (a handful of rows per player).
  const correct =
    battle.revealedIndex >= 0
      ? await db.battleAnswer.findMany({
          where: {
            battleId: battle.id,
            isCorrect: true,
            questionIndex: { lte: battle.revealedIndex },
          },
          select: { userId: true, questionIndex: true },
        })
      : [];
  const correctByUser = new Map<string, Set<number>>();
  for (const row of correct) {
    const set = correctByUser.get(row.userId) ?? new Set<number>();
    set.add(row.questionIndex);
    correctByUser.set(row.userId, set);
  }
  return rankPlayers(battle.players).map((player) => {
    const answer = lastByUser.get(player.userId);
    return {
      userId: player.userId,
      name: battleDisplayName(player.user.firstName, player.user.lastName),
      photoUrl: player.user.photoUrl,
      score: player.score,
      correctCount: player.correctCount,
      rank: player.rank,
      lastPoints: answer ? answer.points : null,
      lastCorrect: answer ? answer.isCorrect : null,
      combo: comboRun(correctByUser.get(player.userId) ?? new Set(), battle.revealedIndex),
    };
  });
}

async function loadBattle(code: string): Promise<BattleWithPlayers> {
  const battle = await db.battle.findUnique({ where: { code }, include: snapshotInclude });
  if (!battle) throw notFound();
  return battle;
}

// ── Snapshot ─────────────────────────────────────────────────────────

export async function getBattleSnapshot(user: User, code: string): Promise<BattleSnapshot> {
  const battle = await loadBattle(code);
  const now = new Date();
  const phase = battlePhase(battle, now);
  const me = battle.players.find((player) => player.userId === user.id);

  let question: BattleQuestionView | null = null;
  let reveal: BattleReveal | null = null;
  let answeredIds: string[] = [];
  let myAnswer: BattleSnapshot['myAnswer'] = null;
  const index = battle.currentIndex;
  if (battle.status === 'IN_PROGRESS' && index >= 0) {
    const row = await loadQuestion(battle.questionIds[index]);
    if (row) {
      question = toQuestionView(battle, row, index);
      answeredIds = await answeredBy(battle.id, index);
      if (me) {
        const mine = await db.battleAnswer.findUnique({
          where: {
            battleId_userId_questionIndex: {
              battleId: battle.id,
              userId: user.id,
              questionIndex: index,
            },
          },
          select: { selectedIndex: true },
        });
        if (mine) {
          myAnswer = {
            index,
            selectedIndex: toDisplayIndex(orderFor(battle.id, row.id), mine.selectedIndex),
          };
        }
      }
      if (phase === 'reveal') reveal = await buildReveal(battle.id, row, index);
    }
  }

  const open = battle.status === 'LOBBY' || battle.status === 'IN_PROGRESS';
  return {
    code: battle.code,
    status: battle.status,
    phase,
    hostName: battleDisplayName(battle.host.firstName, battle.host.lastName),
    isHost: battle.hostId === user.id,
    isPlayer: me !== undefined,
    joinable: open && !me && battle.players.length < BATTLE_MAX_PLAYERS,
    title: battle.title,
    subjectTitle: battle.subject.title as LocalizedText,
    topicTitle: (battle.topic?.title as LocalizedText | undefined) ?? null,
    questionCount: battle.questionCount,
    questionTimeMs: battle.questionTimeMs,
    currentIndex: battle.currentIndex,
    players: battle.players.map((player) => toPlayerView(player, battle.hostId)),
    question,
    answerCount: answeredIds.length,
    answeredIds,
    myAnswer,
    reveal,
    revealedAt: battle.revealedAt?.toISOString() ?? null,
    leaderboard: await buildLeaderboard(battle),
    serverNow: now.toISOString(),
  };
}

// ── Lobby ────────────────────────────────────────────────────────────

export interface CreateBattleInput {
  subjectId: string;
  topicId: string | null;
  questionCount: number;
  hostPlays: boolean;
  /** The room's own name ("11-B: kvadrat tenglamalar"); null for none. */
  title?: string | null;
  /** Seconds per question, BATTLE_MIN..MAX_SECONDS_PER_QUESTION. */
  questionSeconds?: number;
}

const MAX_OPEN_LOBBIES = 3;

export async function createBattle(user: User, input: CreateBattleInput): Promise<BattleCreated> {
  const subject = await db.subject.findFirst({
    where: { id: input.subjectId, isPublished: true, exam: { isPublished: true } },
    select: { id: true },
  });
  if (!subject) throw notFound();
  if (input.topicId) {
    const topic = await db.topic.findFirst({
      where: { id: input.topicId, subjectId: subject.id, isPublished: true },
      select: { id: true },
    });
    if (!topic) throw notFound();
  }
  const available = await db.question.count({
    where: eligibleQuestions(subject.id, input.topicId),
  });
  if (available < BATTLE_MIN_QUESTIONS) throw new ApiError(409, 'NOT_ENOUGH_QUESTIONS');

  await assertLobbyQuota(user.id);
  return allocateBattle({
    hostId: user.id,
    subjectId: subject.id,
    topicId: input.topicId,
    questionCount: Math.min(input.questionCount, available),
    title: cleanBattleTitle(input.title),
    questionTimeMs: (input.questionSeconds ?? BATTLE_QUESTION_TIME_MS / 1000) * 1000,
    ...(input.hostPlays ? { players: { create: { userId: user.id } } } : {}),
  });
}

async function assertLobbyQuota(userId: string): Promise<void> {
  const openLobbies = await db.battle.count({
    where: {
      hostId: userId,
      status: 'LOBBY',
      createdAt: { gte: new Date(Date.now() - 3 * 3600_000) },
    },
  });
  if (openLobbies >= MAX_OPEN_LOBBIES) throw new ApiError(429, 'TOO_MANY_BATTLES');
}

/** Creates a lobby under a fresh random 6-digit code. */
async function allocateBattle(
  data: Omit<Prisma.BattleUncheckedCreateInput, 'code'>,
): Promise<BattleCreated> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    try {
      await db.battle.create({ data: { ...data, code } });
      return { code };
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
  throw new Error('Could not allocate a battle code');
}

/**
 * "Meni yeng!": a new live room with the same topic and the same questions as a finished
 * battle, hosted (and played) by someone who took part. Asking twice gives the same open room.
 */
export async function rematchBattle(user: User, code: string): Promise<BattleCreated> {
  const source = await db.battle.findUnique({
    where: { code },
    select: {
      id: true,
      status: true,
      hostId: true,
      subjectId: true,
      topicId: true,
      questionIds: true,
      title: true,
      questionTimeMs: true,
      players: { where: { userId: user.id }, select: { id: true } },
    },
  });
  if (!source) throw notFound();
  if (source.hostId !== user.id && source.players.length === 0) throw forbidden();
  if (source.status !== 'FINISHED' || source.questionIds.length === 0) {
    throw new ApiError(409, 'BATTLE_CLOSED');
  }
  const open = await db.battle.findFirst({
    where: { hostId: user.id, status: 'LOBBY', sourceBattleId: source.id },
    select: { code: true },
  });
  if (open) return { code: open.code };
  await assertLobbyQuota(user.id);
  return allocateBattle({
    hostId: user.id,
    subjectId: source.subjectId,
    topicId: source.topicId,
    questionCount: source.questionIds.length,
    questionIds: source.questionIds,
    title: source.title,
    questionTimeMs: source.questionTimeMs,
    sourceBattleId: source.id,
    players: { create: { userId: user.id } },
  });
}

export async function joinBattle(user: User, code: string): Promise<void> {
  const battle = await db.battle.findUnique({
    where: { code },
    select: { id: true, status: true, hostId: true, _count: { select: { players: true } } },
  });
  if (!battle) throw notFound();
  if (battle.status === 'FINISHED' || battle.status === 'CANCELLED') {
    throw new ApiError(409, 'BATTLE_CLOSED');
  }
  const existing = await db.battlePlayer.findUnique({
    where: { battleId_userId: { battleId: battle.id, userId: user.id } },
    select: { id: true },
  });
  if (existing) return; // Rejoining after a reconnect: nothing changes.
  if (battle._count.players >= BATTLE_MAX_PLAYERS) throw new ApiError(409, 'BATTLE_FULL');
  let player: PlayerRow;
  try {
    player = await db.battlePlayer.create({
      data: { battleId: battle.id, userId: user.id },
      include: { user: playerUser },
    });
  } catch (error) {
    if (isUniqueViolation(error)) return;
    throw error;
  }
  await publishBattleEvents(code, [
    { type: 'player_joined', player: toPlayerView(player, battle.hostId) },
  ]);
}

export async function leaveBattle(user: User, code: string): Promise<void> {
  const battle = await db.battle.findUnique({
    where: { code },
    select: { id: true, status: true },
  });
  if (!battle) throw notFound();
  // Once the game runs, a player who leaves stays in the table (and can come back).
  if (battle.status !== 'LOBBY') throw new ApiError(409, 'BATTLE_CLOSED');
  const removed = await db.battlePlayer.deleteMany({
    where: { battleId: battle.id, userId: user.id },
  });
  if (removed.count > 0) {
    await publishBattleEvents(code, [{ type: 'player_left', userId: user.id }]);
  }
}

export async function cancelBattle(user: User, code: string): Promise<void> {
  const battle = await db.battle.findUnique({
    where: { code },
    select: { id: true, hostId: true },
  });
  if (!battle) throw notFound();
  if (battle.hostId !== user.id) throw forbidden();
  const cancelled = await db.battle.updateMany({
    where: { id: battle.id, status: { in: ['LOBBY', 'IN_PROGRESS'] } },
    data: { status: 'CANCELLED', finishedAt: new Date() },
  });
  if (cancelled.count > 0) await publishBattleEvents(code, [{ type: 'battle_cancelled' }]);
}

// ── Game ─────────────────────────────────────────────────────────────

function sample<T>(items: T[], count: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy.slice(0, count);
}

/** Who has answered question `index` (ids only; what they chose stays on the server). */
async function answeredBy(battleId: string, index: number): Promise<string[]> {
  const rows = await db.battleAnswer.findMany({
    where: { battleId, questionIndex: index },
    select: { userId: true },
    orderBy: { createdAt: 'asc' },
  });
  return rows.map((row) => row.userId);
}

/** One question's window: it opens after the lead and runs for the room's own time. */
function questionWindow(now: Date, limitMs: number, lead: number = BATTLE_QUESTION_LEAD_MS) {
  const startsAt = new Date(now.getTime() + lead);
  return {
    questionStartedAt: startsAt,
    deadline: new Date(startsAt.getTime() + limitMs),
  };
}

/** A room name as typed, with runs of spaces and control characters squeezed out. */
function cleanBattleTitle(title: string | null | undefined): string | null {
  const clean = (title ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, BATTLE_TITLE_MAX_LENGTH);
  return clean || null;
}

async function announceQuestion(code: string): Promise<void> {
  const battle = await loadBattle(code);
  const question = await loadQuestion(battle.questionIds[battle.currentIndex]);
  if (!question) return;
  await publishBattleEvents(code, [
    { type: 'question_started', question: toQuestionView(battle, question, battle.currentIndex) },
  ]);
}

export async function startBattle(user: User, code: string): Promise<void> {
  const battle = await db.battle.findUnique({
    where: { code },
    select: {
      id: true,
      hostId: true,
      status: true,
      subjectId: true,
      topicId: true,
      questionCount: true,
      questionIds: true,
      questionTimeMs: true,
      _count: { select: { players: true } },
    },
  });
  if (!battle) throw notFound();
  if (battle.hostId !== user.id) throw forbidden();
  if (battle.status === 'IN_PROGRESS') return;
  if (battle.status !== 'LOBBY') throw new ApiError(409, 'BATTLE_CLOSED');
  if (battle._count.players === 0) {
    throw new ApiError(409, 'NO_PLAYERS');
  }
  const pool = await db.question.findMany({
    where: eligibleQuestions(battle.subjectId, battle.topicId),
    select: { id: true },
  });
  const ids = pool.map((question) => question.id);
  // A "Meni yeng!" room replays its set in the same order (minus anything unpublished since).
  const eligible = new Set(ids);
  const preset = battle.questionIds.filter((id) => eligible.has(id));
  const questionIds =
    preset.length >= BATTLE_MIN_QUESTIONS ? preset : sample(ids, battle.questionCount);
  if (questionIds.length < BATTLE_MIN_QUESTIONS) throw new ApiError(409, 'NOT_ENOUGH_QUESTIONS');

  const now = new Date();
  const started = await db.battle.updateMany({
    where: { id: battle.id, status: 'LOBBY' },
    data: {
      status: 'IN_PROGRESS',
      questionIds,
      questionCount: questionIds.length,
      startedAt: now,
      currentIndex: 0,
      revealedIndex: -1,
      // The first question waits longer: "3, 2, 1, BOSHLA!" on every screen.
      ...questionWindow(now, battle.questionTimeMs, BATTLE_START_LEAD_MS),
    },
  });
  if (started.count > 0) await announceQuestion(code);
}

export interface AnswerInput {
  index: number;
  selectedIndex: number;
}

export async function submitBattleAnswer(
  user: User,
  code: string,
  input: AnswerInput,
  /** When the request reached the server; response time and the deadline are judged by it. */
  now: Date = new Date(),
): Promise<BattleAnswerAccepted> {
  const battle = await db.battle.findUnique({
    where: { code },
    select: {
      id: true,
      status: true,
      currentIndex: true,
      revealedIndex: true,
      questionIds: true,
      questionStartedAt: true,
      deadline: true,
      players: { where: { userId: user.id }, select: { id: true } },
      _count: { select: { players: true } },
    },
  });
  if (!battle) throw notFound();
  if (battle.status !== 'IN_PROGRESS') throw new ApiError(409, 'BATTLE_CLOSED');
  if (battle.players.length === 0) throw new ApiError(403, 'NOT_IN_BATTLE');

  if (input.index !== battle.currentIndex || battle.revealedIndex >= input.index) {
    throw new ApiError(409, 'QUESTION_CLOSED');
  }
  if (!battle.questionStartedAt || !battle.deadline) throw new ApiError(409, 'QUESTION_CLOSED');
  if (now < battle.questionStartedAt) throw new ApiError(409, 'TOO_EARLY');
  if (now > battle.deadline) throw new ApiError(409, 'QUESTION_CLOSED');

  const question = await loadQuestion(battle.questionIds[input.index]);
  if (!question) throw notFound();
  const original = toOriginalIndex(orderFor(battle.id, question.id), input.selectedIndex);
  const isCorrect = original === question.correctIndex;
  const timeMs = now.getTime() - battle.questionStartedAt.getTime();
  // Combo: a correct answer that makes 3 (or 5) in a row is worth ×2 (or ×3).
  let multiplier = 1;
  if (isCorrect) {
    const before = await db.battleAnswer.findMany({
      where: {
        battleId: battle.id,
        userId: user.id,
        isCorrect: true,
        questionIndex: { lt: input.index },
      },
      select: { questionIndex: true },
    });
    const run = comboRun(new Set(before.map((row) => row.questionIndex)), input.index - 1) + 1;
    multiplier = comboMultiplier(run);
  }
  // The speed bonus falls to zero at this room's own deadline.
  const limitMs = battle.deadline.getTime() - battle.questionStartedAt.getTime();
  const points = battlePoints(isCorrect, timeMs, limitMs) * multiplier;

  try {
    await db.$transaction(async (tx) => {
      // The question may be revealed while this answer is on its way. The shared lock makes the
      // reveal wait for answers being saved, and an answer that comes second is refused: saved
      // after the scores were added, it would never count.
      const open = await tx.$queryRaw<{ id: string }[]>`
        SELECT "id" FROM "Battle"
        WHERE "id" = ${battle.id} AND "status" = 'IN_PROGRESS'
          AND "currentIndex" = ${input.index} AND "revealedIndex" < ${input.index}
        FOR SHARE`;
      if (open.length === 0) throw new ApiError(409, 'QUESTION_CLOSED');
      // The unique (battleId, userId, questionIndex) index refuses a second answer.
      await tx.battleAnswer.create({
        data: {
          battleId: battle.id,
          userId: user.id,
          questionId: question.id,
          questionIndex: input.index,
          selectedIndex: original,
          isCorrect,
          points,
          timeMs,
        },
      });
      // Scores are added when the question is revealed, so nothing hints at the answer early.
      await tx.$executeRaw`
        INSERT INTO "TopicStat" ("userId", "topicId", "correct", "total", "lastWrongAt", "lastAnsweredAt")
        VALUES (${user.id}, ${question.topicId}, ${isCorrect ? 1 : 0}, 1, ${isCorrect ? null : now}, ${now})
        ON CONFLICT ("userId", "topicId") DO UPDATE SET
          "correct" = "TopicStat"."correct" + EXCLUDED."correct",
          "total" = "TopicStat"."total" + 1,
          "lastWrongAt" = COALESCE(EXCLUDED."lastWrongAt", "TopicStat"."lastWrongAt"),
          "lastAnsweredAt" = EXCLUDED."lastAnsweredAt"`;
      await bumpDailyGoal(tx, user.id, now, user.dailyGoal);
      // A battle answer keeps the streak going; once a day, so the hot path stays one query lighter.
      const streak = activeToday(user.lastActiveDate, now)
        ? null
        : await touchStreak(tx, user.id, now);
      const night = isNightInTashkent(now);
      if (streak || night || isCorrect) {
        await grantTitles(tx, user.id, now, {
          streak,
          nightAnswer: night,
          ...(isCorrect ? { correctInTopicId: question.topicId } : {}),
        });
      }
      if (streak) await grantBadges(tx, user.id, now, { streak });
    });
  } catch (error) {
    if (isUniqueViolation(error)) throw new ApiError(409, 'ALREADY_ANSWERED');
    throw error;
  }

  const answered = await answeredBy(battle.id, input.index);
  const count = answered.length;
  await publishBattleEvents(code, [
    { type: 'answer_count', index: input.index, count, total: battle._count.players, answered },
  ]);
  // Everyone has answered: no need to wait for the timer.
  if (count >= battle._count.players) await revealQuestion(code, battle.id, input.index);
  return { index: input.index, selectedIndex: input.selectedIndex };
}

/** Ends question `index` exactly once: adds its points and publishes the answer and table. */
async function revealQuestion(code: string, battleId: string, index: number): Promise<void> {
  const now = new Date();
  const claimed = await db.$transaction(async (tx) => {
    const updated = await tx.battle.updateMany({
      where: {
        id: battleId,
        status: 'IN_PROGRESS',
        currentIndex: index,
        revealedIndex: { lt: index },
      },
      data: { revealedIndex: index, revealedAt: now },
    });
    if (updated.count === 0) return false;
    await tx.$executeRaw`
      UPDATE "BattlePlayer" AS p SET
        "score" = p."score" + a."points",
        "correctCount" = p."correctCount" + CASE WHEN a."isCorrect" THEN 1 ELSE 0 END
      FROM "BattleAnswer" AS a
      WHERE a."battleId" = ${battleId} AND a."questionIndex" = ${index}
        AND p."battleId" = a."battleId" AND p."userId" = a."userId"`;
    return true;
  });
  if (!claimed) return;

  const battle = await loadBattle(code);
  const question = await loadQuestion(battle.questionIds[index]);
  if (!question) return;
  const [reveal, entries] = await Promise.all([
    buildReveal(battle.id, question, index),
    buildLeaderboard(battle),
  ]);
  await publishBattleEvents(code, [
    { type: 'question_ended', reveal, revealedAt: now.toISOString() },
    { type: 'leaderboard', index, entries },
  ]);
}

async function finishBattle(code: string, battleId: string, lastIndex: number): Promise<void> {
  const now = new Date();
  const weekKey = tashkentWeekStartKey(now);
  const finished = await db.$transaction(
    async (tx) => {
      const updated = await tx.battle.updateMany({
        where: {
          id: battleId,
          status: 'IN_PROGRESS',
          currentIndex: lastIndex,
          revealedIndex: lastIndex,
        },
        data: { status: 'FINISHED', finishedAt: now },
      });
      if (updated.count === 0) return false;
      const players = await tx.battlePlayer.findMany({ where: { battleId } });
      for (const player of rankPlayers(players)) {
        await tx.battlePlayer.update({ where: { id: player.id }, data: { rank: player.rank } });
        await completeOnboardingStep(tx, player.userId, 'FIRST_BATTLE');
        await grantBadges(tx, player.userId, now, {
          wonBattle: player.rank === 1 && players.length >= BATTLE_RANKED_MIN_PLAYERS,
          answeredCorrectly: player.correctCount > 0,
          battleFinished: true,
        });
        const { xp, rankedXp } = battleXp(player.score, player.rank, players.length);
        // Surprise rewards only where XP counts for the ranking (two or more players).
        if (rankedXp > 0) {
          await rollBattleRewards(tx, {
            userId: player.userId,
            battleId,
            battleXp: xp,
            weekKey,
            now,
          });
        }
        if (xp === 0) continue;
        const user = await tx.user.update({
          where: { id: player.userId },
          data: { xp: { increment: xp }, rankedXp: { increment: rankedXp } },
          select: { xp: true, level: true },
        });
        const level = levelForXp(user.xp);
        if (level !== user.level) {
          await tx.user.update({ where: { id: player.userId }, data: { level } });
        }
        if (rankedXp > 0) {
          await tx.$executeRaw`
            INSERT INTO "WeeklyXp" ("userId", "weekStart", "xp")
            VALUES (${player.userId}, ${weekKey}::date, ${rankedXp})
            ON CONFLICT ("userId", "weekStart") DO UPDATE SET "xp" = "WeeklyXp"."xp" + EXCLUDED."xp"`;
        }
      }
      return true;
    },
    { timeout: 30_000 },
  );
  if (!finished) return;
  const battle = await loadBattle(code);
  await publishBattleEvents(code, [{ type: 'game_over', entries: await buildLeaderboard(battle) }]);
  // After the response: players who left hear in the bot how it ended.
  const notify = () =>
    notifyBattleLeavers(battleId, lastIndex).catch((error: unknown) =>
      console.error('[battle] leaver notice failed', error),
    );
  try {
    after(notify);
  } catch {
    // Outside a request (scripts): just send.
    await notify();
  }
}

/**
 * POST /next: ends the open question once its deadline has passed (or everyone answered),
 * or moves on from a revealed question. The host may move on at once; any other participant
 * only after a grace period, so a game continues if the host's device drops.
 * `from` is the phase the caller is looking at: a late "end the question" call from a second
 * device must not skip the answer screen that the first call just opened.
 */
export async function advanceBattle(
  user: User,
  code: string,
  index: number,
  from: 'question' | 'reveal',
): Promise<void> {
  const battle = await db.battle.findUnique({
    where: { code },
    select: {
      id: true,
      hostId: true,
      status: true,
      currentIndex: true,
      revealedIndex: true,
      revealedAt: true,
      deadline: true,
      questionIds: true,
      questionTimeMs: true,
      _count: { select: { players: true } },
    },
  });
  if (!battle) throw notFound();
  const isHost = battle.hostId === user.id;
  if (!isHost) {
    const player = await db.battlePlayer.findUnique({
      where: { battleId_userId: { battleId: battle.id, userId: user.id } },
      select: { id: true },
    });
    if (!player) throw new ApiError(403, 'NOT_IN_BATTLE');
  }
  // Stale or repeated calls (several clients firing at once) are harmless no-ops.
  if (battle.status !== 'IN_PROGRESS' || index !== battle.currentIndex) return;

  const now = Date.now();
  const grace = isHost ? 0 : BATTLE_FALLBACK_GRACE_MS;
  if (battle.revealedIndex < battle.currentIndex) {
    const answered = await db.battleAnswer.count({
      where: { battleId: battle.id, questionIndex: index },
    });
    const timeUp = battle.deadline !== null && now >= battle.deadline.getTime() + grace;
    if (!timeUp && answered < battle._count.players) throw new ApiError(409, 'TOO_EARLY');
    await revealQuestion(code, battle.id, index);
    return;
  }

  if (from === 'question') return; // Already revealed by someone else.
  const revealedAt = battle.revealedAt?.getTime() ?? now;
  if (!isHost && now < revealedAt + BATTLE_REVEAL_MS + grace) throw new ApiError(409, 'TOO_EARLY');
  if (index + 1 >= battle.questionIds.length) {
    await finishBattle(code, battle.id, index);
    return;
  }
  const moved = await db.battle.updateMany({
    where: { id: battle.id, status: 'IN_PROGRESS', currentIndex: index, revealedIndex: index },
    data: { currentIndex: index + 1, ...questionWindow(new Date(), battle.questionTimeMs) },
  });
  if (moved.count > 0) await announceQuestion(code);
}

// ── Lists ────────────────────────────────────────────────────────────

export interface ActiveBattleItem {
  code: string;
  status: 'LOBBY' | 'IN_PROGRESS';
  isHost: boolean;
  subjectTitle: LocalizedText;
  playerCount: number;
  createdAt: string;
}

/** Open battles the user hosts or plays in, so a dropped player can find the way back. */
export async function listActiveBattles(userId: string): Promise<ActiveBattleItem[]> {
  const battles = await db.battle.findMany({
    where: {
      status: { in: ['LOBBY', 'IN_PROGRESS'] },
      createdAt: { gte: new Date(Date.now() - 6 * 3600_000) },
      OR: [{ hostId: userId }, { players: { some: { userId } } }],
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: {
      code: true,
      status: true,
      hostId: true,
      createdAt: true,
      subject: { select: { title: true } },
      _count: { select: { players: true } },
    },
  });
  return battles.map((battle) => ({
    code: battle.code,
    status: battle.status as ActiveBattleItem['status'],
    isHost: battle.hostId === userId,
    subjectTitle: battle.subject.title as LocalizedText,
    playerCount: battle._count.players,
    createdAt: battle.createdAt.toISOString(),
  }));
}
