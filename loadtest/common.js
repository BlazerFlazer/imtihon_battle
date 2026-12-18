// Shared helpers for the k6 scripts (run by k6, not Node).
import http from 'k6/http';

export const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

/** Players written by login.mjs: [{ index, userId, token }]. */
export function loadPlayers() {
  if (!__ENV.PLAYERS) throw new Error('Set PLAYERS to the file written by login.mjs');
  return JSON.parse(open(__ENV.PLAYERS));
}

export function authHeaders(token) {
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}

export function getJson(path, token, params = {}) {
  return http.get(`${BASE_URL}${path}`, {
    ...params,
    headers: { ...authHeaders(token), ...(params.headers || {}) },
  });
}

export function postJson(path, token, body, params = {}) {
  return http.post(`${BASE_URL}${path}`, JSON.stringify(body), {
    ...params,
    headers: { ...authHeaders(token), ...(params.headers || {}) },
  });
}

/** Body of a JSON response, or null. */
export function json(response) {
  try {
    return response.json();
  } catch {
    return null;
  }
}

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}
