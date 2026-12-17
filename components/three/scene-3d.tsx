'use client';

import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { cn } from '@/lib/utils';
import { requestTiltPermission, tiltNeedsPermission } from './tilt';
import type { SceneProps } from './types';
import { useLive3D } from './use-live-3d';

// Each scene is its own chunk (three.js included) and is fetched only when first needed.
const scenes: Record<Scene3DKind, ComponentType<SceneProps>> = {
  cube: dynamic(() => import('./hero-cube-scene'), { ssr: false }),
  crystal: dynamic(() => import('./pro-crystal-scene'), { ssr: false }),
};

export type Scene3DKind = 'cube' | 'crystal';

// Static renders at full and half size; `sizes` matches where each scene sits on the landing.
const placeholders: Record<
  Scene3DKind,
  { src: string; srcSet: string; sizes: string; width: number; height: number }
> = {
  cube: {
    src: '/3d/hero-cube.webp',
    srcSet: '/3d/hero-cube-440.webp 440w, /3d/hero-cube.webp 880w',
    sizes: '(min-width: 1024px) 32rem, (min-width: 640px) 26rem, 13rem',
    width: 880,
    height: 880,
  },
  crystal: {
    src: '/3d/pro-crystal.webp',
    srcSet: '/3d/pro-crystal-360.webp 360w, /3d/pro-crystal.webp 720w',
    sizes: '(min-width: 640px) 18rem, 15rem',
    width: 720,
    height: 720,
  },
};

/**
 * A 3D scene that never blocks the page: the static WebP render is in the HTML from the start
 * (same box, so no layout shift), the WebGL chunk loads only near the viewport, and rendering
 * stops while the scene is off screen or the tab is hidden.
 */
export function Scene3D({
  kind,
  className,
  priority = false,
}: {
  kind: Scene3DKind;
  className?: string;
  /** Load the placeholder eagerly (above the fold). */
  priority?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const live = useLive3D(box);
  const [askTilt, setAskTilt] = useState(false);
  const t = useTranslations('common');

  useEffect(() => {
    setAskTilt(kind === 'cube' && tiltNeedsPermission() && matchMedia('(pointer: coarse)').matches);
  }, [kind]);

  const Scene = scenes[kind];
  const placeholder = placeholders[kind];

  return (
    <div
      ref={box}
      className={cn('relative aspect-square w-full', className)}
      data-3d={live.allowed ? (live.ready ? 'live' : 'loading') : 'static'}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size decorative render */}
      <img
        src={placeholder.src}
        srcSet={placeholder.srcSet}
        sizes={placeholder.sizes}
        width={placeholder.width}
        height={placeholder.height}
        alt=""
        aria-hidden="true"
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        draggable={false}
        className={cn(
          'pointer-events-none absolute inset-0 size-full object-contain transition-opacity duration-500 select-none',
          live.ready && 'opacity-0',
        )}
      />
      {live.mount ? (
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-500',
            live.ready ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Scene frameloop={live.frameloop} onReady={live.onReady} />
        </div>
      ) : null}
      {live.ready && askTilt ? (
        <button
          type="button"
          onClick={() => {
            void requestTiltPermission().then(() => setAskTilt(false));
          }}
          className="absolute bottom-0 left-1/2 min-h-11 -translate-x-1/2 rounded-button border-2 border-edge bg-paper px-3 text-sm font-bold whitespace-nowrap text-ink shadow-(--elev-sticker)"
        >
          {t('tiltPhone')}
        </button>
      ) : null}
    </div>
  );
}
