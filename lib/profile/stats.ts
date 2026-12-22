import 'server-only';
import { HIDDEN_BADGES } from '@/lib/shared/ranking';
import { db, type User } from '@/lib/db';
import { isProActive } from '@/lib/auth/users';
import { activityRange, fillActivity } from '@/lib/shared/activity';
import { tashkentDateKey } from '@/lib/shared/format';
import type { LocalizedText } from '@/lib/shared/localized';
import {
  ACTIVITY_WEEKS,
  HISTORY_PAGE_SIZE,
  type BattleHistoryItem,
  type HistoryPage,
  type ProfileOverview,
  type SubjectAccuracy,
  type TestHistoryItem,
  type TopicAccuracy,
} from '@/lib/shared/profile';
import { levelProgress, currentStreak } from '@/lib/shared/progression';
import { isStrongTopic } from '@/lib/shared/weak-topics';
import { getWeakTopics } from '@/lib/practice/mistakes';

const TOPIC_LIST_SIZE = 5;

async function activityCounts(userId: string, fromKey: string): Promise<Map<string, number>> {
  // Dates are bucketed in Asia/Tashkent; timestamps are stored as UTC without a zone.
  const rows = await db.$queryRaw<{ day: string; count: number }[]>`
    SELECT to_char(((t."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tashkent')::date, 'YYYY-MM-DD') AS day,
           count(*)::int AS count
    FROM (
      SELECT "createdAt" FROM "Answer" WHERE "userId" = ${userId}
      UNION ALL
      SELECT "createdAt" FROM "BattleAnswer" WHERE "userId" = ${userId}
    ) AS t
    WHERE ((t."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tashkent')::date >= ${fromKey}::date
    GROUP BY 1`;
  return new Map(rows.map((row) => [row.day, row.count]));
}

export async function getProfileOverview(user: User): Promise<ProfileOverview> {
  const todayKey = tashkentDateKey();
  const { from } = activityRange(todayKey, ACTIVITY_WEEKS);

  const [
    practiceTotals,
    battleTotals,
    testsFinished,
    battlesPlayed,
    battleWins,
    topicStats,
    weakTopics,
    counts,
    badges,
  ] = await Promise.all([
    db.answer.groupBy({ by: ['isCorrect'], where: { userId: user.id }, _count: { _all: true } }),
    db.battleAnswer.groupBy({
      by: ['isCorrect'],
      where: { userId: user.id },
      _count: { _all: true },
    }),
    db.testAttempt.count({ where: { userId: user.id, finishedAt: { not: null } } }),
    db.battlePlayer.count({ where: { userId: user.id, battle: { status: 'FINISHED' } } }),
    // First place counts as a win only against someone, like the FIRST_WIN badge.
    db.battlePlayer.count({
      where: {
        userId: user.id,
        rank: 1,
        battle: { status: 'FINISHED', players: { some: { userId: { not: user.id } } } },
      },
    }),
    db.topicStat.findMany({
      where: { userId: user.id, total: { gt: 0 } },
      include: {
        topic: {
          select: {
            id: true,
            title: true,
            slug: true,
            subject: {
              select: {
                id: true,
                slug: true,
                title: true,
                order: true,
                exam: { select: { slug: true, order: true } },
              },
            },
          },
        },
      },
    }),
    getWeakTopics(user.id, TOPIC_LIST_SIZE),
    activityCounts(user.id, from),
    db.badge.findMany({
      // Surprise and secret badges stay hidden until earned.
      where: {
        OR: [{ code: { notIn: [...HIDDEN_BADGES] } }, { users: { some: { userId: user.id } } }],
      },
      orderBy: { order: 'asc' },
      include: { users: { where: { userId: user.id }, select: { awardedAt: true } } },
    }),
  ]);

  const tally = (rows: { isCorrect: boolean; _count: { _all: number } }[]) => ({
    answered: rows.reduce((sum, row) => sum + row._count._all, 0),
    correct: rows.find((row) => row.isCorrect)?._count._all ?? 0,
  });
  const practice = tally(practiceTotals);
  const battle = tally(battleTotals);

  const bySubject = new Map<string, SubjectAccuracy & { order: [number, number] }>();
  for (const stat of topicStats) {
    const subject = stat.topic.subject;
    const entry = bySubject.get(subject.id) ?? {
      id: subject.id,
      title: subject.title as LocalizedText,
      correct: 0,
      total: 0,
      order: [subject.exam.order, subject.order] as [number, number],
    };
    entry.correct += stat.correct;
    entry.total += stat.total;
    bySubject.set(subject.id, entry);
  }
  const subjects = [...bySubject.values()]
    .sort((a, b) => a.order[0] - b.order[0] || a.order[1] - b.order[1])
    .map(({ order: _order, ...rest }) => rest);

  const strongTopics: TopicAccuracy[] = topicStats
    .filter(isStrongTopic)
    .sort((a, b) => b.correct / b.total - a.correct / a.total || b.total - a.total)
    .slice(0, TOPIC_LIST_SIZE)
    .map((stat) => ({
      id: stat.topic.id,
      title: stat.topic.title as LocalizedText,
      subjectTitle: stat.topic.subject.title as LocalizedText,
      examSlug: stat.topic.subject.exam.slug,
      subjectSlug: stat.topic.subject.slug,
      correct: stat.correct,
      total: stat.total,
    }));

  const progress = levelProgress(user.xp);

  return {
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      photoUrl: user.photoUrl,
      level: progress.level,
      xp: user.xp,
      levelCurrent: progress.current,
      levelNeeded: progress.needed,
      streak: currentStreak(user.streak, user.lastActiveDate, undefined, user.lastFreezeWeek),
      longestStreak: user.longestStreak,
      isPro: isProActive(user),
      proUntil: user.proUntil?.toISOString() ?? null,
      memberSince: user.createdAt.toISOString(),
    },
    totals: {
      answered: practice.answered + battle.answered,
      correct: practice.correct + battle.correct,
      testsFinished,
      battlesPlayed,
      battleWins,
    },
    subjects,
    strongTopics,
    weakTopics,
    activity: fillActivity(counts, todayKey, ACTIVITY_WEEKS),
    badges: badges.map((badge) => ({
      code: badge.code,
      title: badge.title as LocalizedText,
      description: badge.description as LocalizedText,
      icon: badge.icon,
      awardedAt: badge.users[0]?.awardedAt.toISOString() ?? null,
    })),
  };
}

export async function getTestHistory(
  userId: string,
  cursor: string | undefined,
): Promise<HistoryPage<TestHistoryItem>> {
  const rows = await db.testAttempt.findMany({
    where: { userId, finishedAt: { not: null } },
    orderBy: [{ finishedAt: 'desc' }, { id: 'desc' }],
    take: HISTORY_PAGE_SIZE + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: { topic: { select: { title: true, subject: { select: { title: true } } } } },
  });
  const page = rows.slice(0, HISTORY_PAGE_SIZE);
  return {
    items: page.map((attempt) => ({
      id: attempt.id,
      mode: attempt.mode,
      topicTitle: (attempt.topic?.title as LocalizedText | undefined) ?? null,
      subjectTitle: (attempt.topic?.subject.title as LocalizedText | undefined) ?? null,
      correctCount: attempt.correctCount,
      total: attempt.questionIds.length,
      xpEarned: attempt.xpEarned,
      finishedAt: (attempt.finishedAt ?? attempt.startedAt).toISOString(),
    })),
    nextCursor: rows.length > HISTORY_PAGE_SIZE ? (page.at(-1)?.id ?? null) : null,
  };
}

export async function getBattleHistory(
  userId: string,
  cursor: string | undefined,
): Promise<HistoryPage<BattleHistoryItem>> {
  const rows = await db.battlePlayer.findMany({
    where: { userId, battle: { status: 'FINISHED' } },
    orderBy: [{ joinedAt: 'desc' }, { id: 'desc' }],
    take: HISTORY_PAGE_SIZE + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: {
      battle: {
        select: {
          code: true,
          questionCount: true,
          finishedAt: true,
          createdAt: true,
          subject: { select: { title: true } },
          topic: { select: { title: true } },
          _count: { select: { players: true } },
        },
      },
    },
  });
  const page = rows.slice(0, HISTORY_PAGE_SIZE);
  return {
    items: page.map((player) => ({
      id: player.id,
      code: player.battle.code,
      subjectTitle: player.battle.subject.title as LocalizedText,
      topicTitle: (player.battle.topic?.title as LocalizedText | undefined) ?? null,
      rank: player.rank,
      players: player.battle._count.players,
      score: player.score,
      correctCount: player.correctCount,
      questionCount: player.battle.questionCount,
      finishedAt: (player.battle.finishedAt ?? player.battle.createdAt).toISOString(),
    })),
    nextCursor: rows.length > HISTORY_PAGE_SIZE ? (page.at(-1)?.id ?? null) : null,
  };
}
