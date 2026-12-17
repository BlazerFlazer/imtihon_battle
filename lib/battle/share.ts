import 'server-only';
import { encode } from 'uqr';
import { getPathname } from '@/i18n/navigation';
import type { BattleShareLinks, QrMatrix } from '@/lib/shared/battle';
import type { Locale } from '@/lib/shared/constants';

export const BATTLE_START_PARAM_PREFIX = 'room_';

export function battleShareLinks(code: string, locale: Locale = 'uz'): BattleShareLinks {
  const app = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
  const shortName = process.env.NEXT_PUBLIC_TELEGRAM_MINIAPP_SHORT_NAME;
  return {
    web: `${app}${getPathname({ href: `/battle/${code}`, locale })}`,
    miniApp:
      bot && shortName
        ? `https://t.me/${bot}/${shortName}?startapp=${BATTLE_START_PARAM_PREFIX}${code}`
        : null,
  };
}

/** QR code as SVG path data, built on the server so the encoder stays out of the bundle. */
export function qrMatrix(text: string): QrMatrix {
  const { size, data } = encode(text, { ecc: 'M', border: 0 });
  let path = '';
  data.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) path += `M${x} ${y}h1v1h-1z`;
    }),
  );
  return { size, path };
}
