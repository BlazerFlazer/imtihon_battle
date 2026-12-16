import { CanvasTexture, SRGBColorSpace } from 'three';

/*
 * Letters on the cube are drawn onto canvases with the page's own Unbounded font, so the
 * 3D scene needs no font files or network requests of its own.
 */
const INK = '#1c2340';
const PEN = '#2747d6';
const OK = '#1e9e6a';
const PAPER = '#f6f1e7';

function displayFontFamily(): string {
  const family = getComputedStyle(document.documentElement)
    .getPropertyValue('--font-unbounded')
    .trim();
  return family || 'sans-serif';
}

export async function loadFaceFont(): Promise<string> {
  const family = displayFontFamily();
  try {
    await document.fonts.load(`700 120px ${family}`, 'ABCD?');
  } catch {
    // The system fallback still reads fine.
  }
  return family;
}

/** A printed answer bubble: the letter in a pen circle (idle) or on a green disc (lit). */
export function makeFaceTexture(letter: string, lit: boolean, family: string): CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');

  const c = size / 2;
  ctx.lineCap = 'round';
  if (lit) {
    ctx.fillStyle = OK;
    ctx.beginPath();
    ctx.arc(c, c, 92, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // A loop drawn by hand: slightly oval and overshooting where it closes.
    ctx.strokeStyle = PEN;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(c, c + 2, 90, 84, -0.2, 0.15, Math.PI * 2 + 0.45);
    ctx.stroke();
  }

  ctx.fillStyle = lit ? PAPER : INK;
  ctx.font = `700 112px ${family}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, c, c + 8);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Ruler graduations for the floating ruler. */
export function makeRulerTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.fillStyle = '#ffe45c';
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  for (let i = 0; i <= 40; i += 1) {
    const x = 16 + i * 12;
    const long = i % 10 === 0 ? 40 : i % 5 === 0 ? 28 : 16;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, long);
    ctx.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
