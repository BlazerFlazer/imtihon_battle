'use client';

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void> | void) => { finished: Promise<void> };
};

const NAME = 'test-sheet';

/**
 * Waits (up to `timeoutMs`) for an element matching `selector` to be on the page. Polls with
 * timers: while a view transition is preparing, the browser skips rendering, so
 * requestAnimationFrame callbacks would never run.
 */
function waitFor(selector: string, timeoutMs: number): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const started = Date.now();
    const look = () => {
      const found = document.querySelector<HTMLElement>(selector);
      if (found || Date.now() - started > timeoutMs) resolve(found);
      else setTimeout(look, 16);
    };
    look();
  });
}

/**
 * Navigates so that `source` (the "start test" dialog) grows into the question sheet of the next
 * page (`[data-test-sheet]`): a shared-element View Transition. The old screen (the dialog with
 * its spinner) stays frozen for at most a second while the next page arrives; if it is slower,
 * the dialog just fades and the page comes in as usual. Without the API, or with reduced motion,
 * it just navigates.
 */
export function morphIntoSheet(source: HTMLElement | null, navigate: () => void) {
  const doc = document as ViewTransitionDocument;
  if (
    !source ||
    !doc.startViewTransition ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    navigate();
    return;
  }
  source.style.viewTransitionName = NAME;
  doc.startViewTransition(async () => {
    source.style.viewTransitionName = '';
    navigate();
    const target = await waitFor('[data-test-sheet]', 1000);
    if (target) {
      target.style.viewTransitionName = NAME;
      // Only for this transition: free the name once it is done.
      setTimeout(() => {
        target.style.viewTransitionName = '';
      }, 800);
    }
  });
}
