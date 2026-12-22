import 'server-only';
import { botApi } from '@/lib/bot/api';
import { miniAppButton } from '@/lib/bot/commands';
import { botLocale, botTranslator } from '@/lib/bot/i18n';
import { broadcast } from '@/lib/cron/broadcast';
import { db } from '@/lib/db';
import { BATTLE_RANKED_MIN_PLAYERS } from '@/lib/shared/constants';
import { formatBattleCode } from '@/lib/shared/battle';

/**
 * "Seni kim yengdi?": players who left before the last question (no answer to it) and did not
 * win hear in the bot how it ended, with a button to the results. Everyone still in the room
 * sees the podium there, so they get nothing.
 */
export async function notifyBattleLeavers(battleId: string, lastIndex: number): Promise<void> {
  const battle = await db.battle.findUnique({
    where: { id: battleId },
    select: {
      code: true,
      players: {
        select: {
          userId: true,
          rank: true,
          user: {
            select: {
              id: true,
              telegramId: true,
              firstName: true,
              language: true,
              botStarted: true,
              notifyRating: true,
              isBanned: true,
            },
          },
        },
      },
      answers: { where: { questionIndex: lastIndex }, select: { userId: true } },
    },
  });
  if (!battle || battle.players.length < BATTLE_RANKED_MIN_PLAYERS) return;
  const stayed = new Set(battle.answers.map((answer) => answer.userId));
  const recipients = battle.players
    .filter(
      (player) =>
        !stayed.has(player.userId) &&
        player.rank !== null &&
        player.rank > 1 &&
        player.user.botStarted &&
        player.user.notifyRating &&
        !player.user.isBanned,
    )
    .map((player) => ({ ...player.user, rank: player.rank ?? 0 }));
  if (recipients.length === 0) return;

  await broadcast(recipients, (user) => {
    const t = botTranslator(botLocale(user.language));
    const button = miniAppButton(t('bot.battleResults'), `room_${battle.code}`);
    return botApi().sendMessage(
      user.telegramId.toString(),
      t('bot.battleLeft', {
        name: user.firstName,
        code: formatBattleCode(battle.code),
        place: user.rank,
        players: battle.players.length,
      }),
      button ? { reply_markup: { inline_keyboard: [[button]] } } : {},
    );
  });
}
