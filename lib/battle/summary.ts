import 'server-only';
import { ApiError, notFound } from '@/lib/api/errors';
import { db, type User } from '@/lib/db';
import { longestRun, type MyBattleSummary } from '@/lib/shared/battle';
import { battleXp, levelForXp, levelProgress } from '@/lib/shared/progression';

/** The best moments of my finished battle: fastest correct answer, longest combo, rewards. */
export async function getMyBattleSummary(user: User, code: string): Promise<MyBattleSummary> {
  const battle = await db.battle.findUnique({
    where: { code },
    select: { id: true, status: true },
  });
  if (!battle) throw notFound();
  if (battle.status !== 'FINISHED') throw new ApiError(409, 'BATTLE_CLOSED');
  const [answers, rewards, fresh, players] = await Promise.all([
    db.battleAnswer.findMany({
      where: { battleId: battle.id, userId: user.id, isCorrect: true },
      select: { questionIndex: true, timeMs: true },
    }),
    db.reward.findMany({
      where: { battleId: battle.id, userId: user.id },
      select: { id: true, kind: true, xp: true, seenAt: true },
      orderBy: { createdAt: 'asc' },
    }),
    // XP as it stands after the battle (and any bonus), not as the session loaded it.
    db.user.findUnique({ where: { id: user.id }, select: { xp: true } }),
    db.battlePlayer.findMany({
      where: { battleId: battle.id },
      select: { userId: true, score: true, rank: true },
    }),
  ]);
  const xp = fresh?.xp ?? user.xp;
  const progress = levelProgress(xp);
  // What this battle added: its XP and any bonus. Before it, was the level lower?
  const me = players.find((player) => player.userId === user.id);
  const gained =
    (me ? battleXp(me.score, me.rank ?? players.length, players.length).xp : 0) +
    rewards.reduce((sum, reward) => sum + reward.xp, 0);
  const times = answers.map((answer) => answer.timeMs);
  return {
    fastestMs: times.length ? Math.min(...times) : null,
    bestCombo: longestRun(answers.map((answer) => answer.questionIndex)),
    level: progress.level,
    xpToNext: progress.needed - progress.current,
    xp,
    leveledUp: gained > 0 && levelForXp(xp - gained) < progress.level,
    rewards: rewards.map((reward) => ({
      id: reward.id,
      kind: reward.kind,
      xp: reward.xp,
      seen: reward.seenAt !== null,
    })),
  };
}
