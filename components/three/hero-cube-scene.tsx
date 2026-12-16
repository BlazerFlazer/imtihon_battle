'use client';

import { Float, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  type CanvasTexture,
  CatmullRomCurve3,
  type Group,
  MathUtils,
  type Mesh,
  TubeGeometry,
  Vector3,
} from 'three';
import { loadFaceFont, makeFaceTexture, makeRulerTexture } from './face-textures';
import { PaperStudio, ReadySignal, type SceneProps, usePointerAndTilt } from './shared';

const SIZE = 1.6;
const HALF = SIZE / 2 + 0.004;
const TAU = Math.PI * 2;

type FaceKey = 'A' | 'B' | 'C' | 'D' | '?';

/* Where each face sits, and the cube rotation that turns it towards the camera. */
const FACES: {
  key: FaceKey;
  position: [number, number, number];
  rotation: [number, number, number];
  front: { x: number; y: number };
}[] = [
  { key: 'A', position: [0, 0, HALF], rotation: [0, 0, 0], front: { x: 0, y: 0 } },
  {
    key: 'B',
    position: [HALF, 0, 0],
    rotation: [0, Math.PI / 2, 0],
    front: { x: 0, y: -Math.PI / 2 },
  },
  { key: 'C', position: [0, 0, -HALF], rotation: [0, Math.PI, 0], front: { x: 0, y: Math.PI } },
  {
    key: 'D',
    position: [-HALF, 0, 0],
    rotation: [0, -Math.PI / 2, 0],
    front: { x: 0, y: Math.PI / 2 },
  },
  {
    key: '?',
    position: [0, HALF, 0],
    rotation: [-Math.PI / 2, 0, 0],
    front: { x: Math.PI / 2, y: 0 },
  },
];

/** The nearest angle to `current` that is equivalent to `angle` (avoids long spins). */
function nearest(angle: number, current: number) {
  return angle + TAU * Math.round((current - angle) / TAU);
}

function AnswerCube({ still }: { still: boolean }) {
  const group = useRef<Group>(null);
  const pointer = usePointerAndTilt();
  const [textures, setTextures] = useState<Record<string, CanvasTexture> | null>(null);
  const [picked, setPicked] = useState<FaceKey | null>(null);
  const [hovered, setHovered] = useState(false);
  // Base orientation; pointer tilt is added on top each frame.
  const base = useRef({ x: -0.32, y: 0.62 });
  const releaseTimer = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadFaceFont().then((family) => {
      if (cancelled) return;
      const map: Record<string, CanvasTexture> = {};
      for (const face of FACES) {
        map[face.key] = makeFaceTexture(face.key, false, family);
        map[`${face.key}:lit`] = makeFaceTexture(face.key, true, family);
      }
      setTextures(map);
    });
    return () => {
      cancelled = true;
      if (releaseTimer.current) window.clearTimeout(releaseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!textures) return;
    return () => Object.values(textures).forEach((texture) => texture.dispose());
  }, [textures]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const pick = (event: ThreeEvent<MouseEvent>, key: FaceKey) => {
    event.stopPropagation();
    const cube = group.current;
    if (!cube || still) return;
    const face = FACES.find((item) => item.key === key);
    if (!face) return;
    // Turn the chosen face to the front and flip once over the top on the way.
    base.current = {
      x: nearest(face.front.x, cube.rotation.x) + TAU,
      y: nearest(face.front.y, cube.rotation.y),
    };
    setPicked(key);
    if (releaseTimer.current) window.clearTimeout(releaseTimer.current);
    releaseTimer.current = window.setTimeout(() => {
      setPicked(null);
      base.current = { x: base.current.x - 0.32, y: base.current.y + 0.5 };
    }, 2600);
  };

  useFrame((_, delta) => {
    const cube = group.current;
    if (!cube || still) return;
    const dt = Math.min(delta, 0.05);
    if (!picked) base.current.y += dt * 0.22;
    const follow = picked ? 0.08 : 0.35;
    const tx = base.current.x + pointer.current.y * follow;
    const ty = base.current.y + pointer.current.x * follow;
    cube.rotation.x = MathUtils.damp(cube.rotation.x, tx, picked ? 5 : 3, dt);
    cube.rotation.y = MathUtils.damp(cube.rotation.y, ty, picked ? 5 : 3, dt);
  });

  return (
    <group ref={group} rotation={[base.current.x, base.current.y, 0]}>
      {/* The body takes clicks too, so a face behind it can never be picked through the cube. */}
      <RoundedBox
        args={[SIZE, SIZE, SIZE]}
        radius={0.24}
        smoothness={6}
        onClick={(event) => event.stopPropagation()}
      >
        <meshPhysicalMaterial
          color="#e4e9ff"
          roughness={0.15}
          metalness={0.3}
          transmission={0.3}
          thickness={1.4}
          ior={1.4}
          iridescence={1}
          iridescenceIOR={1.6}
          iridescenceThicknessMinimum={260}
          iridescenceThicknessMaximum={980}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={1.4}
        />
      </RoundedBox>
      {textures
        ? FACES.map((face) => (
            <mesh
              key={face.key}
              position={face.position}
              rotation={face.rotation}
              onClick={(event) => pick(event, face.key)}
              onPointerOver={() => setHovered(true)}
              onPointerOut={() => setHovered(false)}
            >
              <planeGeometry args={[1.02, 1.02]} />
              <meshBasicMaterial
                map={textures[picked === face.key ? `${face.key}:lit` : face.key]}
                transparent
                toneMapped={false}
                depthWrite={false}
              />
            </mesh>
          ))
        : null}
    </group>
  );
}

function Pencil() {
  return (
    <group rotation={[0, 0, -0.9]}>
      <mesh>
        <cylinderGeometry args={[0.075, 0.075, 1.05, 6]} />
        <meshStandardMaterial color="#ffe45c" roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.64, 0]}>
        <cylinderGeometry args={[0.001, 0.075, 0.22, 6]} />
        <meshStandardMaterial color="#e9c89c" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.72, 0]}>
        <cylinderGeometry args={[0.001, 0.026, 0.07, 6]} />
        <meshStandardMaterial color="#1c2340" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.078, 0.078, 0.1, 12]} />
        <meshStandardMaterial color="#b9bdc9" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.69, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.13, 12]} />
        <meshStandardMaterial color="#f4a6b5" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Ruler() {
  const texture = useMemo(() => makeRulerTexture(), []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh rotation={[0.5, -0.3, 0.35]}>
      <boxGeometry args={[1.3, 0.24, 0.04]} />
      <meshStandardMaterial attach="material-0" color="#e8cc4f" />
      <meshStandardMaterial attach="material-1" color="#e8cc4f" />
      <meshStandardMaterial attach="material-2" color="#e8cc4f" />
      <meshStandardMaterial attach="material-3" color="#e8cc4f" />
      <meshStandardMaterial attach="material-4" map={texture} roughness={0.55} />
      <meshStandardMaterial attach="material-5" map={texture} roughness={0.55} />
    </mesh>
  );
}

/** A square-root sign drawn with the checker's red pen, as a rounded tube. */
function RootSign() {
  const geometry = useMemo(() => {
    const points = [
      [-0.42, 0.02],
      [-0.33, 0.08],
      [-0.18, -0.36],
      [0.02, 0.42],
      [0.5, 0.42],
    ].map(([x = 0, y = 0]) => new Vector3(x, y, 0));
    const curve = new CatmullRomCurve3(points, false, 'catmullrom', 0.05);
    return new TubeGeometry(curve, 96, 0.045, 10, false);
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const mesh = useRef<Mesh>(null);
  return (
    <mesh ref={mesh} geometry={geometry} rotation={[0.2, -0.4, 0.1]}>
      <meshStandardMaterial color="#e5484d" roughness={0.35} />
    </mesh>
  );
}

export default function HeroCubeScene({ frameloop, onReady, still = false }: SceneProps) {
  const speed = still ? 0 : 1.4;
  return (
    <Canvas
      frameloop={frameloop}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.2], fov: 35 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: still,
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <PaperStudio />
      <AnswerCube still={still} />
      <Float
        speed={speed}
        rotationIntensity={0.6}
        floatIntensity={0.7}
        position={[-1.02, 1.3, 0.3]}
      >
        <Pencil />
      </Float>
      <Float
        speed={speed * 0.9}
        rotationIntensity={0.5}
        floatIntensity={0.6}
        position={[0.92, -1.45, 0.2]}
      >
        <Ruler />
      </Float>
      <Float
        speed={speed * 1.1}
        rotationIntensity={0.7}
        floatIntensity={0.8}
        position={[1.22, 1.28, -0.2]}
      >
        <RootSign />
      </Float>
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
