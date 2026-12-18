/**
 * Renders the app icons from the brand mark (the initials on lime, as in the site header) into
 * static files: app/favicon.ico (16/32/48), app/icon.png, app/apple-icon.png, public/icons/*.png.
 * Run after changing the mark: pnpm icons
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { ImageResponse } from 'next/og';

const LIME = '#cff367';
const INK = '#0b1f15';

/** Fira Sans Extra Condensed ExtraBold, only the two letters of the mark, as TrueType. */
async function markFont(): Promise<ArrayBuffer> {
  const css = await (
    await fetch(
      'https://fonts.googleapis.com/css2?family=Fira+Sans+Extra+Condensed:wght@800&text=IB',
    )
  ).text();
  const source = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
  if (!source) throw new Error('Font not found');
  return (await fetch(source)).arrayBuffer();
}

let font: ArrayBuffer;

async function png(element: React.ReactElement, size: number): Promise<Buffer> {
  const response = new ImageResponse(element, {
    width: size,
    height: size,
    fonts: [{ name: 'Fira', data: font, weight: 800, style: 'normal' }],
  });
  return Buffer.from(await response.arrayBuffer());
}

/** The mark on a transparent square: a lime tile with rounded corners. */
const mark = (size: number) => (
  <div
    style={{
      width: size,
      height: size,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Math.max(2, Math.round(size / 8)),
      background: LIME,
      color: INK,
      fontFamily: 'Fira',
      fontSize: Math.round(size * 0.56),
      lineHeight: 1,
    }}
  >
    IB
  </div>
);

/** Full-bleed lime for maskable and Apple icons (the OS applies its own mask and corners). */
const fullBleed = (size: number, letters: number) => (
  <div
    style={{
      width: size,
      height: size,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: LIME,
      color: INK,
      fontFamily: 'Fira',
      fontSize: Math.round(size * letters),
      lineHeight: 1,
    }}
  >
    IB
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
  font = await markFont();
  mkdirSync('public/icons', { recursive: true });
  const frames = await Promise.all(
    [16, 32, 48].map(async (size) => ({ size, data: await png(mark(size), size) })),
  );
  writeFileSync('app/favicon.ico', ico(frames));
  writeFileSync('app/icon.png', await png(mark(64), 64));
  writeFileSync('app/apple-icon.png', await png(fullBleed(180, 0.5), 180));
  writeFileSync('public/icons/icon-192.png', await png(mark(192), 192));
  writeFileSync('public/icons/icon-512.png', await png(mark(512), 512));
  // Maskable: the letters stay inside the central 80 % safe zone.
  writeFileSync('public/icons/maskable-512.png', await png(fullBleed(512, 0.36), 512));
  console.log('icons written');
}

void main();
