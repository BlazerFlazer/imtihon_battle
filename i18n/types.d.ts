import type messages from '../messages/uz.json';
import type { routing } from './routing';

// Uzbek is the source dictionary: keys missing there fail the type check.
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
