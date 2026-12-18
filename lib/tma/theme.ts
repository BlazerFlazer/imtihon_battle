/** Forest for a dark Telegram theme: high contrast, never Telegram's own grey-black. */
export const FOREST = '#04321e';

/** WCAG relative luminance of a #rrggbb colour. */
export function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * The Mini App's background for a light Telegram theme: Telegram's own background when it is
 * near-white (ink #0B1F15 then keeps at least 15:1), plain white otherwise.
 */
export function lightPaper(telegramBackground: string | undefined): string {
  if (!telegramBackground || !HEX.test(telegramBackground)) return '#ffffff';
  const ratio = (luminance(telegramBackground) + 0.05) / (luminance('#0b1f15') + 0.05);
  return ratio >= 15 ? telegramBackground.toLowerCase() : '#ffffff';
}

/** Whether a Telegram background colour belongs to a dark theme. */
export function isDarkBackground(telegramBackground: string | undefined): boolean {
  return (
    Boolean(telegramBackground && HEX.test(telegramBackground)) &&
    luminance(telegramBackground as string) < 0.2
  );
}

/**
 * Follows the Telegram theme: `tg-dark` turns every screen forest, `tg-light` lends the white
 * screens Telegram's near-white background. Accents never change. Returns the background used.
 */
export function applyTelegramTheme(dark: boolean, telegramBackground: string | undefined): string {
  const root = document.documentElement;
  root.classList.toggle('tg-dark', dark);
  root.classList.toggle('tg-light', !dark);
  const paper = dark ? FOREST : lightPaper(telegramBackground);
  root.style.setProperty('--tg-paper', paper);
  return paper;
}
