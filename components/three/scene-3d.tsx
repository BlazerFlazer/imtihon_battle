'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { cn } from '@/lib/utils';
import { canUse3D, hasWebGL } from './capabilities';
import { requestTiltPermission, tiltNeedsPermission } from './tilt';
import type { SceneProps } from './types';

// Each scene is its own chunk (three.js included) and is fetched only when first needed.
const scenes: Record<Scene3DKind, ComponentType<SceneProps>> = {
  cube: dynamic(() => import('./hero-cube-scene'), { ssr: false }),
  crystal: dynamic(() => import('./pro-crystal-scene'), { ssr: false }),
};

export type Scene3DKind = 'cube' | 'crystal';

/*
 * three.js is parsed only after the visitor first interacts with the page (move, touch, scroll,
 * key). Until then the static render, which is the same picture, is on screen; this keeps the
 * first load light on phones and in Lighthouse.
 */
let interacted = false;
const interactionWaiters = new Set<() => void>();
const INTERACTION_EVENTS = [
  'pointermove',
  'pointerdown',
  'touchstart',
  'wheel',
  'scroll',
  'keydown',
];

function onFirstInteraction(callback: () => void): () => void {
  if (interacted) {
    callback();
    return () => undefined;
  }
  interactionWaiters.add(callback);
  if (interactionWaiters.size === 1) {
    const fire = () => {
      interacted = true;
      INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, fire));
      interactionWaiters.forEach((waiter) => waiter());
      interactionWaiters.clear();
    };
    INTERACTION_EVENTS.forEach((type) =>
      window.addEventListener(type, fire, { passive: true, once: true }),
    );
  }
  return () => interactionWaiters.delete(callback);
}

/** requestIdleCallback where it exists (not in Safari), a short timeout elsewhere. */
function whenIdle(callback: () => void): number {
  return typeof window.requestIdleCallback === 'function'
    ? window.requestIdleCallback(callback, { timeout: 1500 })
    : window.setTimeout(callback, 200);
}

function cancelIdle(handle: number) {
  if (!handle) return;
  if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(handle);
  else window.clearTimeout(handle);
}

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
  const [allowed, setAllowed] = useState(false);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [askTilt, setAskTilt] = useState(false);
  const [woke, setWoke] = useState(false);

  useEffect(() => {
    setAllowed(canUse3D());
    setAskTilt(kind === 'cube' && tiltNeedsPermission() && matchMedia('(pointer: coarse)').matches);
  }, [kind]);

  // Wakes on the first interaction; the WebGL probe then runs when the browser is idle.
  useEffect(() => {
    if (!allowed) return;
    let idle = 0;
    const stop = onFirstInteraction(() => {
      idle = whenIdle(() => setWoke(hasWebGL()));
    });
    return () => {
      stop();
      cancelIdle(idle);
    };
  }, [allowed]);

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
          ready && 'opacity-0',
        )}
      />
      {allowed && near && woke ? (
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
          className="absolute bottom-0 left-1/2 min-h-11 -translate-x-1/2 rounded-button border-2 border-edge bg-paper px-3 text-sm font-bold whitespace-nowrap text-ink shadow-(--elev-sticker)"
        >
          Telefonni qiyalatib koʻring
        </button>
      ) : null}
    </div>
  );
}
