const CONFETTI_COLORS = ['#6d5ef5', '#f7b733', '#fc4a1a', '#16c784', '#ffffff'];

/** Two side cannons and a burst: the battle podium. Skipped for reduced motion. */
export async function fireConfetti() {
  const { default: confetti } = await import('canvas-confetti');
  const shoot = (x: number, angle: number) =>
    confetti({
      particleCount: 90,
      spread: 70,
      startVelocity: 55,
      angle,
      origin: { x, y: 0.75 },
      colors: CONFETTI_COLORS,
      disableForReducedMotion: true,
    });
  void shoot(0.1, 60);
  void shoot(0.9, 120);
  setTimeout(
    () =>
      void confetti({
        particleCount: 120,
        spread: 110,
        origin: { y: 0.45 },
        colors: CONFETTI_COLORS,
        disableForReducedMotion: true,
      }),
    450,
  );
}

/** One smaller burst from the middle: a new badge. */
export async function burstConfetti() {
  const { default: confetti } = await import('canvas-confetti');
  void confetti({
    particleCount: 80,
    spread: 80,
    startVelocity: 40,
    origin: { y: 0.4 },
    colors: CONFETTI_COLORS,
    zIndex: 200,
    disableForReducedMotion: true,
  });
}
