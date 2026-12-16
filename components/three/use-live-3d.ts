'use client';

import { useEffect, useState, type RefObject } from 'react';
import { canUse3D, hasWebGL } from './capabilities';
import type { SceneFrameloop } from './types';

/*
 * When a 3D scene may start. Kept free of three.js imports: every page that might show 3D
 * imports this, and three.js itself is fetched only once `mount` turns true.
 *
 * three.js is parsed only after the visitor first interacts with the page (move, touch, scroll,
 * key). Until then the static stand-in is on screen; this keeps the first load light on phones
 * and in Lighthouse.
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

export interface Live3D {
  /** This device and visitor get live 3D at all (see `canUse3D`). */
  allowed: boolean;
  /** Mount the scene now: allowed, near the viewport, after the first interaction, WebGL works. */
  mount: boolean;
  /** Render only while on screen and the tab is visible. */
  frameloop: SceneFrameloop;
  /** The first frame is on screen: fade the stand-in out. */
  ready: boolean;
  onReady: () => void;
}

/** Lifecycle of a 3D scene that stands in for (and never blocks) a static picture. */
export function useLive3D(box: RefObject<HTMLElement | null>): Live3D {
  const [allowed, setAllowed] = useState(false);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [woke, setWoke] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAllowed(canUse3D());
  }, []);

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
  }, [allowed, box]);

  return {
    allowed,
    mount: allowed && near && woke,
    frameloop: onScreen && pageVisible ? 'always' : 'never',
    ready,
    onReady: () => setReady(true),
  };
}
