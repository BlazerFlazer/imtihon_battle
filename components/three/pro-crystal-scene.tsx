'use client';

import { Float } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { type Group, LatheGeometry, MathUtils, Vector2 } from 'three';
import { PaperStudio, ReadySignal, type SceneProps, usePointerAndTilt } from './shared';

/** An iridescent crystal with two small sparks orbiting it; meant to sit behind fluted glass. */
function Crystal({ still }: { still: boolean }) {
  const group = useRef<Group>(null);
  const sparks = useRef<Group>(null);
  const pointer = usePointerAndTilt();
  // A cut gem: flat table, crown, girdle and a pointed pavilion, eight facets around.
  const gem = useMemo(
    () =>
      new LatheGeometry(
        [
          new Vector2(0.001, -1.3),
          new Vector2(1.02, 0.12),
          new Vector2(0.98, 0.26),
          new Vector2(0.6, 0.66),
          new Vector2(0.001, 0.66),
        ],
        8,
      ),
    [],
  );

  useFrame((_, delta) => {
    if (still) return;
    const dt = Math.min(delta, 0.05);
    const crystal = group.current;
    if (crystal) {
      crystal.rotation.y += dt * 0.35;
      crystal.rotation.x = MathUtils.damp(
        crystal.rotation.x,
        0.42 + pointer.current.y * 0.25,
        3,
        dt,
      );
    }
    if (sparks.current) sparks.current.rotation.y -= dt * 0.6;
  });

  return (
    <>
      <group ref={group} rotation={[0.42, 0.4, -0.18]}>
        <mesh geometry={gem} scale={1.05}>
          <meshPhysicalMaterial
            color="#dfe4ff"
            roughness={0.1}
            metalness={0.35}
            transmission={0.15}
            thickness={1.2}
            iridescence={1}
            iridescenceIOR={1.38}
            iridescenceThicknessMinimum={180}
            iridescenceThicknessMaximum={820}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMapIntensity={1.6}
            flatShading
          />
        </mesh>
      </group>
      <group ref={sparks} rotation={[0.35, 0, 0.2]}>
        <mesh position={[1.3, 0.35, 0]} scale={0.16}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#ffe45c" roughness={0.3} flatShading />
        </mesh>
        <mesh position={[-1.2, -0.6, 0.4]} scale={0.11}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#2747d6" roughness={0.3} flatShading />
        </mesh>
      </group>
    </>
  );
}

export default function ProCrystalScene({ frameloop, onReady, still = false }: SceneProps) {
  return (
    <Canvas
      frameloop={frameloop}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.4], fov: 35 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: still,
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={1.4} />
      <PaperStudio />
      <Float speed={still ? 0 : 1.2} rotationIntensity={0.3} floatIntensity={0.6}>
        <Crystal still={still} />
      </Float>
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
