import { TMA_FLAG_KEY } from '@/lib/tma/flag';

/*
 * Who gets live 3D. Everyone else sees the static render, which is the same picture.
 *  - never inside the Telegram Mini App (html.tma) — the Mini App is CSS-only;
 *  - never with prefers-reduced-motion;
 *  - not on weak devices: ≤ 4 CPU cores or ≤ 4 GB of memory (where the browser reports it);
 *  - only when WebGL is available.
 * `?3d=1` / `?3d=0` in the URL forces it on or off, for testing.
 */
export function canUse3D(): boolean {
  if (typeof window === 'undefined') return false;
  const force = new URLSearchParams(window.location.search).get('3d');
  if (force === '0') return false;
  // The Mini App flag is set synchronously on entry; the `tma` class only after the SDK loads.
  if (document.documentElement.classList.contains('tma')) return false;
  try {
    if (sessionStorage.getItem(TMA_FLAG_KEY) === '1') return false;
  } catch {
    // Storage blocked: fall through to the other checks.
  }
  if (force !== '1') {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const cores = navigator.hardwareConcurrency || 0;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    if (cores > 0 && cores <= 4) return false;
    if (memory !== undefined && memory <= 4) return false;
  }
  return hasWebGL();
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}
