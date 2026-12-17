import type { MetadataRoute } from 'next';
import { APP_NAME } from '@/lib/shared/constants';

/** Installable web app (PWA): icons are rendered from the brand mark by scripts/make-icons.tsx. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: APP_NAME,
    short_name: APP_NAME,
    description: 'DTM va IELTSga doʻstlar bilan tayyorlaning: mavzuli testlar va jonli battlelar.',
    lang: 'uz',
    start_url: '/dashboard',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f6f1e7',
    theme_color: '#f6f1e7',
    categories: ['education'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
