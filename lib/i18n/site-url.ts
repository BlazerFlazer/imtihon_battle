/** Absolute origin of the site for metadata, sitemap and robots (falls back to localhost in dev). */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');
}
