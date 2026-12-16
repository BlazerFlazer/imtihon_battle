'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';

export type { SceneProps } from './types';

/** Fires onReady after the first rendered frame. */
export function ReadySignal({ onReady }: { onReady: () => void }) {
  const fired = useRef(false);
  useFrame(() => {
    if (fired.current) return;
    fired.current = true;
    requestAnimationFrame(() => onReady());
  });
  return null;
}

/*
 * Studio lighting built from local light panels, rendered once into the environment map.
 * Coloured panels are what the iridescent surfaces reflect: pink, sky and highlighter yellow.
 */
export function PaperStudio() {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer
        form="rect"
        intensity={1.6}
        color="#ffffff"
        position={[0, 4, 4]}
        scale={[8, 2, 1]}
      />
      <Lightformer
        form="rect"
        intensity={5}
        color="#ff9cc6"
        position={[-5, 1, 2]}
        rotation-y={Math.PI / 2.5}
        scale={[4, 6, 1]}
      />
      <Lightformer
        form="rect"
        intensity={5}
        color="#8fd8ff"
        position={[5, 0, 2]}
        rotation-y={-Math.PI / 2.5}
        scale={[4, 6, 1]}
      />
      <Lightformer form="ring" intensity={4} color="#ffe45c" position={[0, -3, 3]} scale={3} />
      <Lightformer
        form="rect"
        intensity={3}
        color="#9be8c4"
        position={[0, -4, -2]}
        rotation-x={-Math.PI / 2}
        scale={[8, 4, 1]}
      />
      <Lightformer
        form="rect"
        intensity={2}
        color="#2747d6"
        position={[0, 0, -6]}
        scale={[10, 10, 1]}
      />
    </Environment>
  );
}

/**
 * Pointer position over the whole window and, on phones, device tilt, both as -1..1.
 * Tilt events start arriving on iOS only after requestTiltPermission() succeeds.
 */
export function usePointerAndTilt() {
  const target = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      target.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onTilt = (event: DeviceOrientationEvent) => {
      if (event.gamma == null || event.beta == null) return;
      // Phone held upright at ~45°: gamma is left/right, beta is towards/away.
      target.current.x = Math.max(-1, Math.min(1, event.gamma / 30));
      target.current.y = Math.max(-1, Math.min(1, (event.beta - 45) / 30));
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('deviceorientation', onTilt, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('deviceorientation', onTilt);
    };
  }, []);
  return target;
}
