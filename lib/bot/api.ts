import 'server-only';
import { Api } from 'grammy';
import { serverEnv, telegramApiRoot } from '@/lib/env.server';

let api: Api | null = null;

/** Bot API client for sending messages outside of webhook updates. */
export function botApi(): Api {
  api ??= new Api(serverEnv().TELEGRAM_BOT_TOKEN, { apiRoot: telegramApiRoot() });
  return api;
}
