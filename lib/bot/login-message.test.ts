import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { botTranslator } from './i18n';

// A message with HTML tags in its text is parsed as ICU rich text and falls back to its key
// ("bot.login.code" was once sent to users). Bold goes in through the values instead.
describe('bot sign-in messages', () => {
  for (const locale of ['uz', 'ru', 'en'] as const) {
    it(`renders in ${locale}`, () => {
      const t = botTranslator(locale);
      const code = t('bot.login.code', {
        code: '<b>123 456</b>',
        minutes: 5,
        site: 'imtihon-battle.vercel.app',
      });
      assert.ok(code.includes('<b>123 456</b>'), code);
      assert.ok(code.includes('imtihon-battle.vercel.app'), code);
      for (const key of ['bot.login.expired', 'bot.login.banned'] as const) {
        assert.notEqual(t(key), key);
      }
    });
  }
});
