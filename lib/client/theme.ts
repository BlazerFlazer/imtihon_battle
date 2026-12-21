/** The site theme on this device: SYSTEM follows the OS, the others are fixed. */
export type ThemeChoice = 'SYSTEM' | 'LIGHT' | 'DARK';

export const THEME_KEY = 'ib-theme';

/**
 * Runs in <head> before the first paint (as a string), so a dark device never flashes white.
 * The Mini App is left alone: there Telegram's own theme decides (`tg-dark`).
 */
export const THEME_SCRIPT = `(function(){try{var r=document.documentElement;if(r.classList.contains('tma'))return;var m=matchMedia('(prefers-color-scheme: dark)');var a=function(){var t=localStorage.getItem('${THEME_KEY}')||'SYSTEM';r.classList.toggle('site-dark',t==='DARK'||(t==='SYSTEM'&&m.matches));};a();m.addEventListener('change',a);window.__ibTheme=a;}catch(e){}})();`;

/** Saves the choice on this device and repaints at once. */
export function applyTheme(choice: ThemeChoice) {
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Private mode: the class below still applies for this visit.
  }
  const root = document.documentElement;
  if (root.classList.contains('tma')) return;
  const dark =
    choice === 'DARK' ||
    (choice === 'SYSTEM' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.classList.toggle('site-dark', dark);
}
