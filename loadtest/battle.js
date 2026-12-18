// One live battle with 50 players: player 1 creates the room, the other 49 join by code, then
// everyone answers each question at a human pace while the host moves the game on. Players
// read the state by polling, which costs the server more than the Realtime channel real
// clients listen to, so this is a harsher test than a real game.
//
//   k6 run -e BASE_URL=https://imtihon-battle.vercel.app -e PLAYERS=players.json loadtest/battle.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';
import { getJson, json, loadPlayers, postJson } from './common.js';

const PLAYERS = Number(__ENV.BATTLE_PLAYERS || 50);
const QUESTIONS = Number(__ENV.BATTLE_QUESTIONS || 5);
const REVEAL_MS = 7_000; // BATTLE_REVEAL_MS
const POLL_SECONDS = 1.5;

const players = loadPlayers().slice(0, PLAYERS);

export const options = {
  setupTimeout: '60s',
  scenarios: {
    battle: { executor: 'per-vu-iterations', vus: PLAYERS, iterations: 1, maxDuration: '10m' },
  },
  thresholds: {
    battle_answer_ok: ['rate>0.98'],
    battle_answer_ms: ['p(95)<1500'],
    battle_state_ms: ['p(95)<1500'],
    battle_finished: ['count>=1'],
  },
};

// "Too early" (409) is how the server refuses a premature move-on; it is expected traffic.
http.setResponseCallback(http.expectedStatuses({ min: 200, max: 299 }, 409));

const answerTime = new Trend('battle_answer_ms', true);
const stateTime = new Trend('battle_state_ms', true);
const answerOk = new Rate('battle_answer_ok');
const joined = new Counter('battle_joined');
const finished = new Counter('battle_finished');
const finalRanked = new Trend('battle_final_players');

export function setup() {
  const host = players[0].token;
  const catalog = json(getJson('/api/catalog', host));
  const subject = catalog.exams[0].subjects[0];
  const created = postJson('/api/battle', host, {
    subjectId: subject.id,
    topicId: null,
    questionCount: QUESTIONS,
    hostPlays: true,
  });
  check(created, { 'battle created': (r) => r.status === 201 });
  const code = json(created)?.code;
  if (!code) throw new Error(`could not create a battle: ${created.status} ${created.body}`);
  console.log(`battle ${code}: ${subject.slug}, ${QUESTIONS} questions, ${PLAYERS} players`);
  return { code };
}

function state(code, token) {
  const response = getJson(`/api/battle/${code}`, token, { tags: { name: 'battle state' } });
  stateTime.add(response.timings.duration);
  return json(response);
}

export default function ({ code }) {
  const isHost = __VU === 1;
  const token = players[__VU - 1].token;

  if (!isHost) {
    sleep(Math.random() * 20); // people arrive over ~20 seconds
    const response = postJson(`/api/battle/${code}/join`, token, {}, { tags: { name: 'join' } });
    check(response, { joined: (r) => r.status === 200 });
  }
  joined.add(1);

  const lobbySince = Date.now();
  const answered = new Set();
  for (;;) {
    const snapshot = state(code, token);
    if (!snapshot) {
      sleep(POLL_SECONDS);
      continue;
    }
    if (snapshot.status === 'FINISHED') {
      if (isHost) {
        finished.add(1);
        finalRanked.add(snapshot.leaderboard.length);
        check(snapshot, { 'everyone ranked': (s) => s.leaderboard.length === PLAYERS });
      }
      return;
    }
    if (snapshot.status === 'CANCELLED') return;
    const now = Date.parse(snapshot.serverNow);

    if (snapshot.status === 'LOBBY') {
      // Start once everyone is in, or after two minutes with whoever came.
      if (isHost && (snapshot.players.length >= PLAYERS || Date.now() - lobbySince > 120_000)) {
        const started = postJson(
          `/api/battle/${code}/start`,
          token,
          {},
          { tags: { name: 'start' } },
        );
        check(started, { started: (r) => r.status === 200 });
      }
      sleep(POLL_SECONDS);
      continue;
    }

    const question = snapshot.question;
    if (snapshot.phase === 'question' && question) {
      if (!answered.has(question.index) && !snapshot.myAnswer) {
        answered.add(question.index);
        // Think for 1-8 s, but never past the deadline.
        const left = (Date.parse(question.deadline) - now) / 1000;
        sleep(Math.max(0, Math.min(1 + Math.random() * 7, left - 1)));
        const response = postJson(
          `/api/battle/${code}/answer`,
          token,
          { index: question.index, selectedIndex: Math.floor(Math.random() * 4) },
          { tags: { name: 'answer' } },
        );
        answerTime.add(response.timings.duration);
        answerOk.add(response.status === 200);
        continue;
      }
      const everyone = snapshot.answerCount >= snapshot.players.length;
      if (isHost && (everyone || now >= Date.parse(question.deadline))) {
        postJson(
          `/api/battle/${code}/next`,
          token,
          { index: question.index, from: 'question' },
          {
            tags: { name: 'next' },
          },
        );
        continue;
      }
    }

    if (snapshot.phase === 'reveal' && isHost && snapshot.revealedAt) {
      const wait = Date.parse(snapshot.revealedAt) + REVEAL_MS - now;
      if (wait > 0) sleep(wait / 1000);
      postJson(
        `/api/battle/${code}/next`,
        token,
        { index: snapshot.currentIndex, from: 'reveal' },
        { tags: { name: 'next' } },
      );
      continue;
    }

    sleep(POLL_SECONDS);
  }
}
