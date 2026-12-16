'use client';

import { Edges } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CanvasTexture, type Group, MathUtils, SRGBColorSpace } from 'three';
import { loadFaceFont } from './face-textures';
import { ReadySignal, usePointerAndTilt } from './shared';
import type { SceneProps } from './types';

/** Where one stand sits, in CSS pixels from the top left of the canvas box. */
export interface StandRect {
  place: 1 | 2 | 3;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PodiumSceneProps extends SceneProps {
  stands: StandRect[];
}

const INK = '#1c2340';
// The same gold, silver and bronze as the flat stands and the rank stamps.
const MEDAL: Record<StandRect['place'], string> = { 1: '#f2c94c', 2: '#cfd6e2', 3: '#e0a272' };
// How far the stands lean back to show their tops, and how much they sway.
const LEAN = 0.24;
const SWAY = 0.1;

/** The place number, printed in Unbounded onto a transparent canvas. */
function useNumberTexture(place: number) {
  const [texture, setTexture] = useState<CanvasTexture | null>(null);
  useEffect(() => {
    let cancelled = false;
    let made: CanvasTexture | null = null;
    void loadFaceFont().then((family) => {
      if (cancelled) return;
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 170px ${family}`;
      ctx.fillText(String(place), size / 2, size / 2 + 10);
      made = new CanvasTexture(canvas);
      made.colorSpace = SRGBColorSpace;
      made.anisotropy = 4;
      setTexture(made);
    });
    return () => {
      cancelled = true;
      made?.dispose();
    };
  }, [place]);
  return texture;
}

function Stand({ rect, index, still }: { rect: StandRect; index: number; still: boolean }) {
  const pivot = useRef<Group>(null);
  const pointer = usePointerAndTilt();
  const { size } = useThree();
  const label = useNumberTexture(rect.place);

  // Orthographic camera at zoom 1: one world unit is one CSS pixel, origin in the middle.
  const x = rect.x + rect.width / 2 - size.width / 2;
  const bottom = size.height / 2 - (rect.y + rect.height);
  const depth = Math.min(rect.width * 0.35, 48);
  const labelSize = Math.min(rect.width, rect.height) * 0.62;

  useFrame(({ clock }, delta) => {
    const stand = pivot.current;
    if (!stand || still) return;
    const dt = Math.min(delta, 0.05);
    const target =
      Math.sin(clock.elapsedTime * 0.7 + index * 1.4) * SWAY + pointer.current.x * 0.18;
    stand.rotation.y = MathUtils.damp(stand.rotation.y, target, 4, dt);
  });

  return (
    // Pivot on the bottom edge, so leaning and swaying keep the stand on the floor line.
    <group ref={pivot} position={[x, bottom, 0]} rotation={[LEAN, 0, 0]}>
      <mesh position={[0, rect.height / 2, -depth / 2]}>
        <boxGeometry args={[rect.width, rect.height, depth]} />
        <meshLambertMaterial color={MEDAL[rect.place]} toneMapped={false} />
        <Edges color={INK} lineWidth={2} threshold={20} />
      </mesh>
      {label ? (
        <mesh position={[0, rect.height / 2, 0.5]}>
          <planeGeometry args={[labelSize, labelSize]} />
          <meshBasicMaterial map={label} transparent toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
}

export default function PodiumScene({
  frameloop,
  onReady,
  still = false,
  stands,
}: PodiumSceneProps) {
  const ordered = useMemo(() => [...stands].sort((a, b) => a.x - b.x), [stands]);
  return (
    <Canvas
      frameloop={frameloop}
      dpr={[1, 1.5]}
      orthographic
      camera={{ position: [0, 0, 600], zoom: 1, near: 1, far: 2000 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <ambientLight intensity={2.2} />
      {/* Light from the upper left, like the hard sticker shadows elsewhere. */}
      <directionalLight position={[-300, 500, 600]} intensity={1.3} />
      {ordered.map((rect, index) => (
        <Stand key={rect.place} rect={rect} index={index} still={still} />
      ))}
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
