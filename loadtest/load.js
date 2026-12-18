// 100 signed-in players using the site at once: pages, catalog, ranking, daily usage and
// practice tests (start, read, answer). Run after login.mjs, within the tokens' hour:
//
//   k6 run -e BASE_URL=https://imtihon-battle.vercel.app -e PLAYERS=players.json loadtest/load.js
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';
import { BASE_URL, getJson, json, loadPlayers, pick, postJson } from './common.js';

const players = loadPlayers();

export const options = {
  scenarios: {
    players: {
      executor: 'ramping-vus',
      startVUs: 0,
      // SMOKE=1: a short run with 5 players to check the script itself.
      stages: __ENV.SMOKE
        ? [
            { duration: '10s', target: 5 },
            { duration: '20s', target: 5 },
          ]
        : [
            { duration: '1m', target: 100 },
            { duration: '3m', target: 100 },
            { duration: '30s', target: 0 },
          ],
      gracefulRampDown: '30s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    'http_req_duration{kind:page}': ['p(95)<2000'],
    'http_req_duration{kind:api}': ['p(95)<1500'],
    practice_answer_ok: ['rate>0.99'],
  },
};

// A free player stops at 15 questions a day: that refusal is the product working, not an error.
http.setResponseCallback(http.expectedStatuses({ min: 200, max: 399 }));
const LIMIT_OK = http.expectedStatuses({ min: 200, max: 399 }, 403);

const answerTime = new Trend('practice_answer_ms', true);
const answerOk = new Rate('practice_answer_ok');
const limitHit = new Rate('practice_daily_limit');

let topics = null;
let attemptId = null;

function freeTopics(token) {
  const catalog = json(getJson('/api/catalog', token, { tags: { kind: 'api', name: 'catalog' } }));
  const list = [];
  for (const exam of catalog?.exams ?? [])
    for (const subject of exam.subjects)
      for (const topic of subject.topics)
        if (!topic.isPremium && topic.questionCount > 0) list.push(topic.id);
  return list;
}

export default function () {
  const player = players[(__VU - 1) % players.length];
  const token = player.token;

  group('pages', () => {
    const page = pick(['/', '/ru', '/en']);
    const response = http.get(`${BASE_URL}${page}`, { tags: { kind: 'page', name: page } });
    check(response, { 'page 200': (r) => r.status === 200 });
  });

  group('api reads', () => {
    if (!topics) topics = freeTopics(token);
    const ranking = getJson(`/api/leaderboard?period=${pick(['week', 'all'])}`, token, {
      tags: { kind: 'api', name: 'leaderboard' },
    });
    check(ranking, { 'leaderboard 200': (r) => r.status === 200 });
    const usage = getJson('/api/me/usage', token, { tags: { kind: 'api', name: 'usage' } });
    check(usage, { 'usage 200': (r) => r.status === 200 });
  });

  group('practice', () => {
    if (!topics || topics.length === 0) return;
    if (!attemptId) {
      const started = postJson(
        '/api/practice/attempts',
        token,
        { topicId: pick(topics), timerEnabled: false, restart: false },
        { tags: { kind: 'api', name: 'practice start' }, responseCallback: LIMIT_OK },
      );
      if (started.status === 403) {
        limitHit.add(true);
        return;
      }
      attemptId = json(started)?.attemptId ?? null;
      if (!attemptId) return;
    }
    const state = json(
      getJson(`/api/practice/attempts/${attemptId}`, token, {
        tags: { kind: 'api', name: 'practice state' },
      }),
    );
    const next = state?.questions?.find((question) => question.answer === null);
    if (!state || state.finishedAt || !next) {
      attemptId = null;
      return;
    }
    sleep(1 + Math.random() * 3); // reading the question
    const answered = postJson(
      `/api/practice/attempts/${attemptId}/answers`,
      token,
      { questionId: next.id, selectedIndex: Math.floor(Math.random() * 4), timeMs: 4000 },
      { tags: { kind: 'api', name: 'practice answer' }, responseCallback: LIMIT_OK },
    );
    if (answered.status === 403) {
      limitHit.add(true);
      return;
    }
    limitHit.add(false);
    answerTime.add(answered.timings.duration);
    answerOk.add(answered.status === 200);
  });

  sleep(2 + Math.random() * 3);
}
