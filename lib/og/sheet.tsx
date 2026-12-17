import 'server-only';
import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';
import { siteUrl } from '@/lib/i18n/site-url';
import { APP_NAME } from '@/lib/shared/constants';
import { BrandSticker, OG_COLORS } from './brand-mark';
import { ogFonts } from './fonts';

export const OG_SIZE = { width: 1200, height: 630 };

const RULE_GAP = 46;
const MARGIN_X = 112;

/**
 * A ruled exam sheet with a red margin, the brand in the header and the site's host at the foot:
 * the same paper as the site, so a shared link looks like it.
 */
function Sheet({ children }: { children: ReactNode }) {
  const host = new URL(siteUrl()).host;
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        background: OG_COLORS.paper,
        color: OG_COLORS.ink,
        fontFamily: 'Manrope, Noto Sans',
      }}
    >
      {Array.from({ length: 12 }, (_, index) => (
        <div
          key={index}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 118 + index * RULE_GAP,
            height: 2,
            background: OG_COLORS.rule,
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: MARGIN_X,
          width: 3,
          background: OG_COLORS.check,
          opacity: 0.55,
        }}
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          padding: `52px 72px 44px ${MARGIN_X + 44}px`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <BrandSticker size={64} />
          <span
            style={{ display: 'flex', fontFamily: 'Unbounded', fontSize: 30, letterSpacing: -0.5 }}
          >
            {APP_NAME}
          </span>
        </div>
        {children}
        <span style={{ display: 'flex', fontSize: 24, color: OG_COLORS.inkSoft, fontWeight: 600 }}>
          {host}
        </span>
      </div>
    </div>
  );
}

/** The body between header and footer: a column, as Satori lays out only flex boxes. */
export function OgBody({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, marginTop: 40 }}>
      {children}
    </div>
  );
}

/** Renders a card; `text` lists every string on it so the font subsets cover them. */
export async function ogImage(content: ReactNode, text: string[]): Promise<ImageResponse> {
  const fonts = await ogFonts([APP_NAME, new URL(siteUrl()).host, ...text].join(''));
  return new ImageResponse(<Sheet>{content}</Sheet>, { ...OG_SIZE, fonts });
}

/** A handwritten-style label stuck on the sheet: marker yellow with an ink frame. */
export function OgChip({ children }: { children: string }) {
  return (
    <span
      style={{
        display: 'flex',
        padding: '10px 20px',
        border: `3px solid ${OG_COLORS.ink}`,
        borderRadius: 10,
        background: OG_COLORS.paper2,
        boxShadow: `4px 4px 0 ${OG_COLORS.ink}`,
        fontSize: 26,
        fontWeight: 800,
      }}
    >
      {children}
    </span>
  );
}
