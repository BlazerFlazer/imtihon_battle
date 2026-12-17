// The brand mark drawn for next/og (Satori): a tilted ink-framed sticker with crossed swords.
// Plain inline styles only; Satori has no Tailwind and no CSS variables.

export const OG_COLORS = {
  paper: '#f6f1e7',
  paper2: '#ece5d6',
  ink: '#1c2340',
  inkSoft: '#5a6075',
  pen: '#2747d6',
  pen2: '#3d5ce8',
  check: '#e5484d',
  marker: '#ffe45c',
  rule: '#c9d3ee',
} as const;

const SWORDS = [
  'm13 19 6-6',
  'M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5',
  'm14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586',
  'm16 16 4 4',
  'm19 21 2-2',
  'm5 14 4 4',
  'm5 21-2-2',
  'M7.5 16.5 4 20',
];

export function SwordsGlyph({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {SWORDS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** The sticker itself; `size` is its side. Border and shadow scale with it. */
export function BrandSticker({ size, tilt = -3 }: { size: number; tilt?: number }) {
  const border = Math.max(2, Math.round(size / 18));
  const shadow = Math.max(2, Math.round(size / 16));
  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: Math.round(size * 0.22),
        border: `${border}px solid ${OG_COLORS.ink}`,
        background: `linear-gradient(160deg, ${OG_COLORS.pen2} 0%, ${OG_COLORS.pen} 70%)`,
        boxShadow: `${shadow}px ${shadow}px 0 ${OG_COLORS.ink}`,
        transform: `rotate(${tilt}deg)`,
      }}
    >
      <SwordsGlyph size={Math.round(size * 0.56)} color={OG_COLORS.paper} />
    </div>
  );
}
