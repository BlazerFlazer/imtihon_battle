import { flushSync } from 'react-dom';

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

/**
 * Switches the theme as a blot of ink spreading from the button: the new theme soaks across the
 * page with an uneven edge and a few splashes (~600 ms, the one animation allowed to be that
 * long). Uses the View Transitions API; without it, or with reduced motion, the theme just
 * changes. In the Mini App the blot is a plain circle, cheaper on weak phones.
 *
 * `apply` must change the theme synchronously (setTheme); `next` is the theme it resolves to.
 */
export function inkThemeSwap(
  origin: { x: number; y: number },
  next: 'light' | 'dark',
  apply: () => void,
) {
  const doc = document as ViewTransitionDocument;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const switchNow = () => {
    flushSync(apply);
    // next-themes applies the class in an effect; set it here too so the snapshot is right.
    root.classList.toggle('dark', next === 'dark');
    root.style.colorScheme = next;
  };
  if (!doc.startViewTransition || reduce) {
    switchNow();
    return;
  }

  const { x, y } = origin;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const plain = root.classList.contains('tma');
  root.dataset.inkSwap = plain ? 'circle' : 'blot';
  const transition = doc.startViewTransition(switchNow);
  void transition.ready.then(() => {
    const timing = {
      duration: 600,
      easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
      pseudoElement: '::view-transition-new(root)',
    };
    if (plain) {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
        timing,
      );
      return;
    }
    // The blot reaches at least 36% of its box from the centre: size the mask to cover the page.
    const size = (far / 0.36) * 1.05;
    root.animate(
      {
        maskSize: ['0px 0px', `${size}px ${size}px`],
        maskPosition: [`${x}px ${y}px`, `${x - size / 2}px ${y - size / 2}px`],
      },
      timing,
    );
  });
  void transition.finished.finally(() => {
    delete root.dataset.inkSwap;
  });
}
