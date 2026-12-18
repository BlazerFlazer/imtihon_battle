import 'server-only';

type Weight = 400 | 600 | 700 | 800;
export interface OgFont {
  name: string;
  data: ArrayBuffer;
  weight: Weight;
  style: 'normal';
}

/**
 * Downloads a Google font subset that covers exactly `text` (TrueType, which Satori reads). The
 * app's own fonts are WOFF2 files Satori can't use. Returns null when Google is unreachable, so the
 * image still renders with the built-in fallback font.
 */
async function googleFont(family: string, weight: Weight, text: string): Promise<OgFont | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url, { next: { revalidate: 60 * 60 * 24 * 7 } })).text();
    const source = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
    if (!source) return null;
    const response = await fetch(source, { next: { revalidate: 60 * 60 * 24 * 7 } });
    if (!response.ok) return null;
    return { name: family, data: await response.arrayBuffer(), weight, style: 'normal' };
  } catch (error) {
    console.warn('[og] font download failed', family, error);
    return null;
  }
}

/**
 * The site's fonts: Fira Sans Extra Condensed for the capitals, Golos Text for text, JetBrains
 * Mono for data, Noto Sans as the fallback for glyphs they lack. Every character on the card
 * must be in `text`; headline capitals are added here, as the cards set them in upper case.
 */
export async function ogFonts(text: string): Promise<OgFont[]> {
  const unique = [...new Set(`${text}${text.toUpperCase()}0123456789 :%#+-.,!?`)].join('');
  const fonts = await Promise.all([
    googleFont('Fira Sans Extra Condensed', 800, unique),
    googleFont('Golos Text', 600, unique),
    googleFont('JetBrains Mono', 600, unique),
    googleFont('Noto Sans', 600, unique),
  ]);
  return fonts.filter((font): font is OgFont => font !== null);
}
