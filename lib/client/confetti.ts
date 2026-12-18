/**
 * Confetti from our desk: blue pen, highlighter, red pen, paper and ink, as torn paper scraps and
 * little dots. Bursts start at the element that earned them (a button, the winner's stand), not
 * from the corners of the screen. canvas-confetti is only downloaded the first time it fires, and
 * nothing fires for reduced motion.
 */
const CONFETTI_COLORS = ['#2747d6', '#ffe45c', '#e5484d', '#f6f1e7', '#1c2340'];

type Origin = Element | DOMRect | { x: number; y: number } | null | undefined;

function reducedMotion() {
  return typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** The centre of an element (or rectangle) as a 0–1 fraction of the viewport. */
function toOrigin(from: Origin): { x: number; y: number } {
  if (!from) return { x: 0.5, y: 0.45 };
  if ('getBoundingClientRect' in from) from = from.getBoundingClientRect();
  if ('width' in from) {
    return {
      x: (from.left + from.width / 2) / window.innerWidth,
      y: (from.top + from.height / 2) / window.innerHeight,
    };
  }
  return from;
}

async function load() {
  const { default: confetti } = await import('canvas-confetti');
  return confetti;
}

/**
 * One burst out of an element. A second, slower puff of scraps follows a moment later and drifts
 * down over it, so some of the paper seems to settle on the button and slide off.
 */
export async function burstFrom(from?: Origin, { big = false }: { big?: boolean } = {}) {
  if (reducedMotion()) return;
  const confetti = await load();
  const origin = toOrigin(from);
  const scraps = confetti.shapeFromPath({ path: 'M0 0 L10 1 L9 6 L1 7 Z' });
  const common = {
    origin,
    colors: CONFETTI_COLORS,
    zIndex: 200,
    disableForReducedMotion: true,
  } as const;

  void confetti({
    ...common,
    particleCount: big ? 120 : 70,
    spread: big ? 100 : 75,
    startVelocity: big ? 48 : 38,
    ticks: 220,
    scalar: 1,
    shapes: [scraps, 'circle'],
  });
  setTimeout(
    () =>
      void confetti({
        ...common,
        origin: { x: origin.x, y: origin.y - 0.08 },
        particleCount: big ? 40 : 24,
        spread: 50,
        startVelocity: 12,
        gravity: 0.55,
        drift: 0.3,
        ticks: 260,
        scalar: 0.9,
        shapes: [scraps],
      }),
    260,
  );
}

/** The battle podium: a burst from the winner's stand (or the middle of the screen). */
export async function fireConfetti(from?: Origin) {
  await burstFrom(from, { big: true });
}

/** A new badge: one burst from the badge. */
export async function burstConfetti(from?: Origin) {
  await burstFrom(from);
}
