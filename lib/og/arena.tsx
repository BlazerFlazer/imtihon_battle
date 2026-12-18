import 'server-only';
import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';
import { siteUrl } from '@/lib/i18n/site-url';
import { APP_NAME } from '@/lib/shared/constants';
import { ogFonts } from './fonts';

export const OG_SIZE = { width: 1200, height: 630 };

/** The palette in plain values: Satori has no Tailwind and no CSS variables. */
export const OG = {
  forest: '#04321e',
  lime: '#cff367',
  fuchsia: '#d72f92',
  white: '#ffffff',
  soft: '#b9c8bf',
  ink: '#0b1f15',
  rule: 'rgba(255,255,255,0.16)',
  display: 'Fira Sans Extra Condensed',
  text: 'Golos Text, Noto Sans',
  mono: 'JetBrains Mono',
} as const;

/** Grain over the gradient: SVG fractal noise, the same texture as the site's arena. */
const GRAIN = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`,
)}`;

/** The brand mark: the initials on a lime square, as in the site header. */
export function OgMark({ size }: { size: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: Math.round(size / 8),
        background: OG.lime,
        color: OG.ink,
        fontFamily: OG.display,
        fontSize: Math.round(size * 0.5),
        fontWeight: 800,
      }}
    >
      IB
    </div>
  );
}

/**
 * A forest card with the one brand gradient (forest, fuchsia, lime) rising from the right under
 * grain. Text stays on the forest half, left aligned: the brand at the top, the host at the foot.
 */
function Arena({ children }: { children: ReactNode }) {
  const host = new URL(siteUrl()).host;
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        background: `linear-gradient(112deg, ${OG.forest} 0%, ${OG.forest} 50%, ${OG.fuchsia} 80%, ${OG.lime} 100%)`,
        color: OG.white,
        fontFamily: OG.text,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws plain img only */}
      <img
        src={GRAIN}
        width={1200}
        height={630}
        alt=""
        style={{ position: 'absolute', top: 0, left: 0, opacity: 0.22 }}
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          padding: '56px 72px 48px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <OgMark size={56} />
          <span
            style={{
              display: 'flex',
              fontFamily: OG.display,
              fontWeight: 800,
              fontSize: 34,
              textTransform: 'uppercase',
            }}
          >
            {APP_NAME}
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, marginTop: 44 }}>
          {children}
        </div>
        <span style={{ display: 'flex', fontFamily: OG.mono, fontSize: 24, color: OG.soft }}>
          {host}
        </span>
      </div>
    </div>
  );
}

/** The body between brand and host: a column (Satori lays out flex boxes only, and a fragment
 *  would land in a row). */
export function OgBody({ children }: { children: ReactNode }) {
  return <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>{children}</div>;
}

/** The headline: narrow capitals, the loudest thing on the card. */
export function OgTitle({ children, size = 96 }: { children: string; size?: number }) {
  return (
    <span
      style={{
        display: 'flex',
        maxWidth: 760,
        fontFamily: OG.display,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 0.95,
        textTransform: 'uppercase',
      }}
    >
      {children}
    </span>
  );
}

/** A line of secondary text under the headline. */
export function OgText({ children }: { children: string }) {
  return (
    <span
      style={{
        display: 'flex',
        maxWidth: 700,
        marginTop: 20,
        fontSize: 28,
        lineHeight: 1.35,
        color: OG.soft,
      }}
    >
      {children}
    </span>
  );
}

/** Facts in one row at the bottom of the body: each after a small lime square, no frames. */
export function OgFacts({ items }: { items: string[] }) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        rowGap: 12,
        columnGap: 36,
        marginTop: 'auto',
        marginBottom: 28,
        maxWidth: 760,
      }}
    >
      {items.map((item) => (
        <span
          key={item}
          style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, fontWeight: 600 }}
        >
          <span style={{ display: 'flex', width: 12, height: 12, background: OG.lime }} />
          {item}
        </span>
      ))}
    </div>
  );
}

/** Renders a card; `text` lists every string on it so the font subsets cover them. */
export async function ogImage(content: ReactNode, text: string[]): Promise<ImageResponse> {
  const fonts = await ogFonts(
    [APP_NAME, APP_NAME.toUpperCase(), 'IB', new URL(siteUrl()).host, ...text].join(''),
  );
  return new ImageResponse(<Arena>{content}</Arena>, { ...OG_SIZE, fonts });
}
