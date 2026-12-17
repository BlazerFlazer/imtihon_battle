/**
 * Renders the app icons from the brand mark (lib/og/brand-mark.tsx) into static files:
 *   app/favicon.ico (16/32/48), app/icon.png, app/apple-icon.png, public/icons/*.png.
 * Run after changing the mark: pnpm icons
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { ImageResponse } from 'next/og';
import { BrandSticker, OG_COLORS, SwordsGlyph } from '../lib/og/brand-mark';

async function png(element: React.ReactElement, size: number): Promise<Buffer> {
  const response = new ImageResponse(element, { width: size, height: size });
  return Buffer.from(await response.arrayBuffer());
}

/** Transparent square with the tilted sticker inside (room left for the tilt and shadow). */
const sticker = (size: number) => (
  <div
    style={{
      width: size,
      height: size,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <BrandSticker size={Math.round(size * 0.8)} />
  </div>
);

/** Full-bleed pen blue for maskable and Apple icons (the OS applies its own mask and corners). */
const fullBleed = (size: number, glyph: number) => (
  <div
    style={{
      width: size,
      height: size,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: `linear-gradient(160deg, ${OG_COLORS.pen2} 0%, ${OG_COLORS.pen} 70%)`,
    }}
  >
    <SwordsGlyph size={Math.round(size * glyph)} color={OG_COLORS.paper} />
  </div>
);

/** ICO container holding PNG frames (supported by every current browser). */
function ico(frames: { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);
  const entries: Buffer[] = [];
  let offset = 6 + frames.length * 16;
  for (const frame of frames) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(frame.size >= 256 ? 0 : frame.size, 0);
    entry.writeUInt8(frame.size >= 256 ? 0 : frame.size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(frame.data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += frame.data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...frames.map((frame) => frame.data)]);
}

async function main() {
  mkdirSync('public/icons', { recursive: true });
  const frames = await Promise.all(
    [16, 32, 48].map(async (size) => ({ size, data: await png(sticker(size), size) })),
  );
  writeFileSync('app/favicon.ico', ico(frames));
  writeFileSync('app/icon.png', await png(sticker(64), 64));
  writeFileSync('app/apple-icon.png', await png(fullBleed(180, 0.5), 180));
  writeFileSync('public/icons/icon-192.png', await png(sticker(192), 192));
  writeFileSync('public/icons/icon-512.png', await png(sticker(512), 512));
  // Maskable: the glyph stays inside the central 80 % safe zone.
  writeFileSync('public/icons/maskable-512.png', await png(fullBleed(512, 0.42), 512));
  console.log('icons written');
}

void main();
