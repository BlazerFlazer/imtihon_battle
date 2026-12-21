'use client';

/**
 * Where the user last pressed (pointer or key on a focused control), so a dialog or sheet can
 * grow out of the button that opened it. One passive listener for the whole app.
 */
let last: { x: number; y: number; at: number } | null = null;
let installed = false;

function install() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  window.addEventListener(
    'pointerdown',
    (event) => {
      last = { x: event.clientX, y: event.clientY, at: performance.now() };
    },
    { capture: true, passive: true },
  );
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const rect = target.getBoundingClientRect();
      last = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        at: performance.now(),
      };
    },
    { capture: true, passive: true },
  );
}

install();

/** The press that most likely opened what is mounting now (within the last second). */
export function recentPress(): { x: number; y: number } | null {
  install();
  if (!last || performance.now() - last.at > 1000) return null;
  return { x: last.x, y: last.y };
}
