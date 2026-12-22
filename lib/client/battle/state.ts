import type { BattleEvent, BattlePhase, BattleSnapshot } from '@/lib/shared/battle';

const statusRank = { LOBBY: 0, IN_PROGRESS: 1, FINISHED: 2, CANCELLED: 2 } as const;

/** Orders snapshots by game progress, so a slow fetch never rolls the screen back. */
export function progressRank(snapshot: BattleSnapshot): number {
  const revealed = snapshot.phase === 'reveal' ? 1 : 0;
  return statusRank[snapshot.status] * 10_000 + (snapshot.currentIndex + 1) * 2 + revealed;
}

/**
 * Takes a snapshot fetched from the server. An older one is ignored. One of the same moment may
 * have left the server before my answer (or someone else's) arrived, so it never takes those back.
 */
export function mergeSnapshot(current: BattleSnapshot, next: BattleSnapshot): BattleSnapshot {
  const ahead = progressRank(next) - progressRank(current);
  if (ahead < 0) return current;
  if (ahead > 0 || next.currentIndex !== current.currentIndex) return next;
  const fewer = next.answerCount < current.answerCount;
  return {
    ...next,
    myAnswer: next.myAnswer ?? current.myAnswer,
    answerCount: fewer ? current.answerCount : next.answerCount,
    answeredIds: fewer ? current.answeredIds : next.answeredIds,
  };
}

/** Applies one channel event to the local state. Stale or repeated events change nothing. */
export function applyBattleEvent(state: BattleSnapshot, event: BattleEvent): BattleSnapshot {
  switch (event.type) {
    case 'player_joined': {
      if (state.players.some((player) => player.userId === event.player.userId)) return state;
      return { ...state, players: [...state.players, event.player] };
    }
    case 'player_left':
      return {
        ...state,
        players: state.players.filter((player) => player.userId !== event.userId),
      };
    case 'question_started': {
      const { question } = event;
      if (question.index <= state.currentIndex && state.status === 'IN_PROGRESS') return state;
      return {
        ...state,
        status: 'IN_PROGRESS',
        phase: 'countdown',
        currentIndex: question.index,
        question,
        answerCount: 0,
        answeredIds: [],
        myAnswer: null,
        reveal: null,
        revealedAt: null,
        joinable: state.joinable,
      };
    }
    case 'answer_count':
      if (event.index !== state.currentIndex || event.count <= state.answerCount) return state;
      return { ...state, answerCount: event.count, answeredIds: event.answered };
    case 'question_ended':
      if (event.reveal.index !== state.currentIndex || state.phase === 'reveal') return state;
      return { ...state, phase: 'reveal', reveal: event.reveal, revealedAt: event.revealedAt };
    case 'leaderboard':
      if (event.index !== state.currentIndex) return state;
      return { ...state, leaderboard: event.entries };
    case 'game_over':
      return {
        ...state,
        status: 'FINISHED',
        phase: 'finished',
        joinable: false,
        leaderboard: event.entries,
      };
    case 'battle_cancelled':
      return { ...state, status: 'CANCELLED', phase: 'cancelled', joinable: false };
    case 'presence':
      return state;
  }
}

/** countdown → question happens on the clock, without a server event. */
export function livePhase(state: BattleSnapshot, serverNow: number): BattlePhase {
  if (state.phase !== 'countdown' && state.phase !== 'question') return state.phase;
  const startsAt = state.question ? Date.parse(state.question.startsAt) : 0;
  return serverNow < startsAt ? 'countdown' : 'question';
}
