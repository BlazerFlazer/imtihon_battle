'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { cn } from '@/lib/utils';
import { canUse3D } from './capabilities';
import { requestTiltPermission, tiltNeedsPermission } from './tilt';
import type { SceneProps } from './types';

// Each scene is its own chunk (three.js included) and is fetched only when first needed.
const scenes: Record<Scene3DKind, ComponentType<SceneProps>> = {
  cube: dynamic(() => import('./hero-cube-scene'), { ssr: false }),
  crystal: dynamic(() => import('./pro-crystal-scene'), { ssr: false }),
};

export type Scene3DKind = 'cube' | 'crystal';

const placeholders: Record<Scene3DKind, { src: string; width: number; height: number }> = {
  cube: { src: '/3d/hero-cube.webp', width: 880, height: 880 },
  crystal: { src: '/3d/pro-crystal.webp', width: 720, height: 720 },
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
  const [allowed, setAllowed] = useState(false);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [askTilt, setAskTilt] = useState(false);

  useEffect(() => {
    setAllowed(canUse3D());
    setAskTilt(kind === 'cube' && tiltNeedsPermission() && matchMedia('(pointer: coarse)').matches);
  }, [kind]);

  useEffect(() => {
    const element = box.current;
    if (!allowed || !element) return;
    const loader = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true);
          loader.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    const visibility = new IntersectionObserver(([entry]) =>
      setOnScreen(Boolean(entry?.isIntersecting)),
    );
    loader.observe(element);
    visibility.observe(element);
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      loader.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [allowed]);

  const Scene = scenes[kind];
  const placeholder = placeholders[kind];

  return (
    <div
      ref={box}
      className={cn('relative aspect-square w-full', className)}
      data-3d={allowed ? (ready ? 'live' : 'loading') : 'static'}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size decorative render */}
      <img
        src={placeholder.src}
        width={placeholder.width}
        height={placeholder.height}
        alt=""
        aria-hidden="true"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className={cn(
          'pointer-events-none absolute inset-0 size-full object-contain transition-opacity duration-500 select-none',
          ready && 'opacity-0',
        )}
      />
      {allowed && near ? (
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-500',
            ready ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Scene
            frameloop={onScreen && pageVisible ? 'always' : 'never'}
            onReady={() => setReady(true)}
          />
        </div>
      ) : null}
      {allowed && ready && askTilt ? (
        <button
          type="button"
          onClick={() => {
            void requestTiltPermission().then(() => setAskTilt(false));
          }}
          className="absolute right-2 bottom-2 min-h-11 rounded-button border-2 border-edge bg-paper px-3 text-sm font-bold text-ink shadow-(--elev-sticker)"
        >
          Telefonni qiyalatib koʻring
        </button>
      ) : null}
    </div>
  );
}
