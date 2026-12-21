import { Sky, Stars, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import type { Group } from 'three';
import logoUrl from '../assets/logo.png';
import type { SceneId } from '../types';
import { Ball, Box, Chair, Cyl, Lights, Plant, type V3 } from './parts';

/* ------------------------------------------------------------------ CAFÉ */

function RoundTable({ p, chairs = true }: { p: V3; chairs?: boolean }) {
  return (
    <group position={p}>
      <Cyl p={[0, 0.76, 0]} r={0.55} h={0.05} c="#e8d5b5" cast />
      <Cyl p={[0, 0.38, 0]} r={0.05} h={0.76} c="#2b1b10" cast />
      <Cyl p={[0, 0.02, 0]} r={0.28} h={0.04} c="#2b1b10" />
      <Cyl p={[0.1, 0.84, 0.05]} r={0.05} rt={0.04} h={0.1} c="#ffffff" />
      {chairs && <Chair p={[-0.85, 0, 0]} rotY={Math.PI / 2} c="#7a4a25" />}
      {chairs && <Chair p={[0.85, 0, 0]} rotY={-Math.PI / 2} c="#7a4a25" />}
    </group>
  );
}

function Cafe({ night }: { night: boolean }) {
  const wall = night ? '#2b2240' : '#ecdcc6';
  return (
    <group>
      <Lights night={night} />
      <color attach="background" args={[night ? '#0c0a1c' : '#d9c7ad']} />
      {night && <pointLight position={[-2, 3, -1.2]} intensity={14} distance={10} color="#ffb667" />}
      {night && <pointLight position={[2, 3, -1.2]} intensity={14} distance={10} color="#ffb667" />}
      {night && <pointLight position={[0, 2.2, 3]} intensity={6} distance={9} color="#ffcf99" />}

      <Box p={[0, -0.05, -0.5]} s={[18, 0.1, 9]} c="#8b5a2b" r={0.6} />
      <Box p={[0, 2.5, -3.9]} s={[18, 5, 0.2]} c={wall} />
      <Box p={[-9, 2.5, -0.5]} s={[0.2, 5, 9]} c={wall} />
      <Box p={[9, 2.5, -0.5]} s={[0.2, 5, 9]} c={wall} />
      <Box p={[0, 0.5, -3.78]} s={[18, 1, 0.05]} c={night ? '#3a2a55' : '#c9a57a'} />

      {/* window */}
      <Box
        p={[3.2, 2.35, -3.75]}
        s={[4, 2.2, 0.05]}
        c={night ? '#0b1030' : '#aee1ff'}
        e={night ? '#1a2a7a' : '#cfeeff'}
        ei={night ? 0.5 : 1}
      />
      <Box p={[3.2, 3.5, -3.7]} s={[4.2, 0.12, 0.1]} c="#3b2a1a" />
      <Box p={[3.2, 1.2, -3.7]} s={[4.2, 0.12, 0.1]} c="#3b2a1a" />
      <Box p={[1.1, 2.35, -3.7]} s={[0.12, 2.4, 0.1]} c="#3b2a1a" />
      <Box p={[5.3, 2.35, -3.7]} s={[0.12, 2.4, 0.1]} c="#3b2a1a" />
      <Box p={[3.2, 2.35, -3.7]} s={[0.08, 2.3, 0.08]} c="#3b2a1a" />

      {/* counter */}
      <Box p={[-4.6, 0.55, -2.7]} s={[3.8, 1.1, 0.9]} c="#5b3a1e" cast />
      <Box p={[-4.6, 1.13, -2.7]} s={[4, 0.07, 1.05]} c="#2b1b10" cast />
      <Box p={[-5.5, 1.4, -2.8]} s={[0.8, 0.5, 0.5]} c="#b8bcc8" r={0.3} cast />
      <Box p={[-5.5, 1.7, -2.8]} s={[0.9, 0.06, 0.55]} c="#8f94a3" r={0.3} />
      <Cyl p={[-4.4, 1.25, -2.6]} r={0.07} h={0.16} c="#ffffff" />
      <Cyl p={[-4.1, 1.25, -2.7]} r={0.07} h={0.16} c="#f7b267" />
      <Box p={[-3.6, 1.32, -2.7]} s={[0.5, 0.3, 0.35]} c="#d9a066" />

      {/* shelf and menu board */}
      <Box p={[-4.6, 2.35, -3.7]} s={[3.6, 0.06, 0.3]} c="#4a2f18" />
      {[-5.8, -5.2, -4.6, -4.0, -3.4].map((x, i) => (
        <Cyl key={x} p={[x, 2.55, -3.7]} r={0.11} h={0.4} c={['#d94f4f', '#4f8bd9', '#e8b84a', '#5ab88a', '#a063d1'][i]} />
      ))}
      <Box p={[-4.6, 3.35, -3.78]} s={[3, 1.1, 0.05]} c="#18261c" />
      {[3.6, 3.3, 3.05].map((y, i) => (
        <Box key={y} p={[-4.9 + i * 0.1, y, -3.74]} s={[1.6 - i * 0.2, 0.05, 0.02]} c="#e9efe2" />
      ))}

      {/* furniture */}
      <RoundTable p={[5.6, 0, -1.2]} />
      <RoundTable p={[-7.2, 0, -0.6]} chairs={false} />
      <Plant p={[7.8, 0, -3]} s={1.3} />
      <Plant p={[-8, 0, -3.1]} s={1} />

      {/* pendant lamps */}
      {[-2, 2].map((x) => (
        <group key={x}>
          <Cyl p={[x, 4.2, -1.2]} r={0.015} h={1.6} c="#222222" />
          <Cyl p={[x, 3.3, -1.2]} r={0.4} rt={0.1} h={0.35} c="#f4c26a" e="#ffb347" ei={night ? 1.6 : 0.5} />
        </group>
      ))}

      {/* art */}
      <Box p={[0, 2.8, -3.76]} s={[1.5, 1, 0.05]} c="#7c3aed" />
      <Box p={[0, 2.8, -3.72]} s={[1.3, 0.8, 0.03]} c="#fbbf24" />
    </group>
  );
}

/* ---------------------------------------------------------------- STREET */

function Car() {
  const ref = useRef<Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = (state.clock.elapsedTime * 1.7) % 30;
    ref.current.position.x = -15 + t;
  });
  return (
    <group ref={ref} position={[-15, 0.1, 5.2]}>
      <Box p={[0, 0.45, 0]} s={[2.5, 0.6, 1.15]} c="#d9381e" r={0.4} cast />
      <Box p={[-0.1, 0.95, 0]} s={[1.3, 0.5, 1.05]} c="#b82d17" r={0.4} cast />
      <Box p={[-0.1, 0.97, 0]} s={[1.2, 0.36, 1.08]} c="#9cc8e8" r={0.2} />
      {([-0.8, 0.8] as number[]).map((x) =>
        ([-0.58, 0.58] as number[]).map((z) => (
          <Cyl key={`${x}${z}`} p={[x, 0.2, z]} r={0.22} h={0.2} c="#111111" rot={[Math.PI / 2, 0, 0]} />
        )),
      )}
      <Box p={[1.26, 0.5, 0.35]} s={[0.05, 0.14, 0.2]} c="#fff6cf" e="#fff2a8" ei={2} />
      <Box p={[1.26, 0.5, -0.35]} s={[0.05, 0.14, 0.2]} c="#fff6cf" e="#fff2a8" ei={2} />
    </group>
  );
}

const BUILDINGS = [
  { x: -10, w: 4.2, h: 7, c: '#8a6f9e' },
  { x: -5.6, w: 4.6, h: 9.5, c: '#5b7fa6' },
  { x: -0.8, w: 5, h: 6, c: '#c28b5a' },
  { x: 4.4, w: 4.6, h: 8.5, c: '#6a8f7a' },
  { x: 9.4, w: 4.6, h: 10.5, c: '#9c6b6b' },
];

function Acacia({ p, s = 1 }: { p: V3; s?: number }) {
  return (
    <group position={p} scale={s}>
      <Cyl p={[0, 1.3, 0]} r={0.13} rt={0.09} h={2.6} c="#5a3d22" cast />
      <Cyl p={[0.35, 2.55, 0]} r={0.07} rt={0.05} h={0.9} c="#5a3d22" rot={[0, 0, -0.7]} />
      <Ball p={[0, 3.1, 0]} r={1} c="#4f7a2a" sc={[2.2, 0.38, 2]} cast />
      <Ball p={[0.9, 3.35, 0.2]} r={0.7} c="#5f8c33" sc={[1.8, 0.32, 1.5]} cast />
    </group>
  );
}

function LampPost({ p, night }: { p: V3; night: boolean }) {
  return (
    <group position={p}>
      <Cyl p={[0, 1.8, 0]} r={0.07} h={3.6} c="#2a2f3a" cast />
      <Box p={[0.3, 3.62, 0]} s={[0.8, 0.07, 0.12]} c="#2a2f3a" />
      <Box p={[0.62, 3.55, 0]} s={[0.3, 0.1, 0.22]} c="#fff1c2" e="#ffd27a" ei={night ? 2.2 : 0.2} />
      {night && <pointLight position={[0.6, 3.3, 0.4]} intensity={16} distance={9} color="#ffd9a0" />}
    </group>
  );
}

function Street({ night }: { night: boolean }) {
  return (
    <group>
      <Lights night={night} />
      {night ? (
        <>
          <color attach="background" args={['#070b24']} />
          <fog attach="fog" args={['#0a1030', 16, 55]} />
          <Stars radius={70} depth={30} count={1400} factor={3.5} fade />
        </>
      ) : (
        <>
          <Sky distance={450000} sunPosition={[10, 8, -12]} turbidity={5} rayleigh={1.3} />
          <fog attach="fog" args={['#d3e6f5', 22, 70]} />
        </>
      )}

      {/* ground */}
      <Box p={[0, -0.1, -0.5]} s={[60, 0.2, 5]} c="#b9b9bf" r={0.9} />
      <Box p={[0, -0.12, 2.15]} s={[60, 0.24, 0.3]} c="#d3d3d8" />
      <Box p={[0, -0.2, 8.3]} s={[60, 0.1, 12]} c="#2c2f38" r={0.95} />
      {[-12, -8, -4, 0, 4, 8, 12].map((x) => (
        <Box key={x} p={[x, -0.14, 5.3]} s={[2, 0.02, 0.18]} c="#f5d442" />
      ))}

      {/* buildings */}
      {BUILDINGS.map((b, bi) => {
        const cols = Math.max(2, Math.floor(b.w / 1.15));
        const rows = Math.floor((b.h - 1.8) / 1.35);
        return (
          <group key={b.x}>
            <Box p={[b.x, b.h / 2, -5.2]} s={[b.w, b.h, 3.2]} c={night ? '#1a2040' : b.c} cast />
            {Array.from({ length: rows }).map((_, r) =>
              Array.from({ length: cols }).map((__, cIdx) => {
                const lit = (r * 7 + cIdx * 13 + bi * 5) % 3 !== 0;
                const x = b.x - b.w / 2 + (cIdx + 0.5) * (b.w / cols);
                return (
                  <Box
                    key={`${r}-${cIdx}`}
                    p={[x, 2.2 + r * 1.35, -3.58]}
                    s={[0.6, 0.78, 0.05]}
                    c={night ? (lit ? '#ffd88a' : '#1d2447') : '#9cc9e6'}
                    e={night && lit ? '#ffc65c' : undefined}
                    ei={1.4}
                    r={0.3}
                  />
                );
              }),
            )}
            <Box p={[b.x, 1.1, -3.57]} s={[1, 2.2, 0.05]} c={night ? '#2b2f55' : '#4a3a2a'} />
          </group>
        );
      })}

      <Acacia p={[-6.6, 0, -2.4]} s={1.1} />
      <Acacia p={[7, 0, -2.2]} s={0.95} />
      <LampPost p={[-4.6, 0, -2.4]} night={night} />
      <LampPost p={[4.9, 0, -2.4]} night={night} />
      <Box p={[0, 0.45, -3.2]} s={[2.2, 0.1, 0.5]} c="#7a4a25" />
      <Box p={[0, 0.8, -3.42]} s={[2.2, 0.5, 0.08]} c="#7a4a25" />
      <Car />
    </group>
  );
}

/* ---------------------------------------------------------------- OFFICE */

function Desk({ p, night, flip = 1 }: { p: V3; night: boolean; flip?: number }) {
  return (
    <group position={p}>
      <Box p={[0, 0.74, 0]} s={[2, 0.06, 0.9]} c="#d6c3a1" cast />
      <Box p={[-0.9, 0.37, 0]} s={[0.06, 0.74, 0.8]} c="#8d7a5c" />
      <Box p={[0.9, 0.37, 0]} s={[0.06, 0.74, 0.8]} c="#8d7a5c" />
      <Box p={[0, 1.02, -0.2]} s={[0.78, 0.46, 0.04]} c="#0b1020" e="#60a5fa" ei={night ? 1.4 : 0.7} />
      <Box p={[0, 0.84, -0.2]} s={[0.1, 0.18, 0.08]} c="#2a2f3a" />
      <Box p={[0, 0.78, 0.15]} s={[0.5, 0.03, 0.16]} c="#2a2f3a" />
      <Cyl p={[0.7, 0.82, 0.15]} r={0.05} h={0.1} c="#f87171" />
      <Chair p={[0.1 * flip, 0, 0.95]} rotY={Math.PI} c="#334155" />
    </group>
  );
}

function Poster() {
  const texture = useTexture(logoUrl);
  return (
    <mesh position={[-4.6, 2.5, -3.77]}>
      <planeGeometry args={[1.9, 1.9]} />
      <meshStandardMaterial map={texture} roughness={0.5} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.25} />
    </mesh>
  );
}

function Office({ night }: { night: boolean }) {
  const skyline: [number, number][] = [
    [-1.4, 1.6],
    [-0.8, 2.2],
    [-0.2, 1.3],
    [0.45, 2.6],
    [1.1, 1.8],
    [1.7, 2.3],
  ];
  return (
    <group>
      <Lights night={night} strength={night ? 0.8 : 0.9} />
      <color attach="background" args={[night ? '#0a0d22' : '#cfd6e4']} />
      {night && <pointLight position={[-2.2, 3, -1]} intensity={14} distance={11} color="#e6ecff" />}
      {night && <pointLight position={[2.2, 3, -1]} intensity={14} distance={11} color="#e6ecff" />}

      <Box p={[0, -0.05, -0.5]} s={[18, 0.1, 9]} c={night ? '#3c4454' : '#6b7587'} r={0.9} />
      <Box p={[0, 2.5, -3.9]} s={[18, 5, 0.2]} c={night ? '#242a3d' : '#e9edf3'} />
      <Box p={[-9, 2.5, -0.5]} s={[0.2, 5, 9]} c={night ? '#242a3d' : '#dde3ec'} />
      <Box p={[9, 2.5, -0.5]} s={[0.2, 5, 9]} c={night ? '#242a3d' : '#dde3ec'} />
      <Box p={[0, 0.12, -3.78]} s={[18, 0.24, 0.05]} c={night ? '#171c2b' : '#b7c0cf'} />

      {/* window with skyline */}
      <Box
        p={[3.2, 2.5, -3.75]}
        s={[4.6, 2.6, 0.05]}
        c={night ? '#0b1030' : '#b7e1ff'}
        e={night ? '#16226b' : '#d6efff'}
        ei={night ? 0.5 : 1}
      />
      {skyline.map(([dx, h], i) => (
        <Box
          key={dx}
          p={[3.2 + dx, 1.2 + h / 2, -3.7]}
          s={[0.5, h, 0.04]}
          c={night ? '#141a3a' : '#8da6c4'}
          e={night ? '#ffd88a' : undefined}
          ei={night ? 0.25 + (i % 3) * 0.1 : 0}
        />
      ))}
      <Box p={[3.2, 3.85, -3.68]} s={[4.8, 0.12, 0.1]} c="#2a2f3a" />
      <Box p={[3.2, 1.15, -3.68]} s={[4.8, 0.12, 0.1]} c="#2a2f3a" />
      <Box p={[0.85, 2.5, -3.68]} s={[0.12, 2.8, 0.1]} c="#2a2f3a" />
      <Box p={[5.55, 2.5, -3.68]} s={[0.12, 2.8, 0.1]} c="#2a2f3a" />

      {/* brand poster */}
      <Suspense fallback={null}>
        <Poster />
      </Suspense>

      {/* whiteboard */}
      <Box p={[-1.2, 2.2, -3.78]} s={[2.6, 1.5, 0.05]} c="#f8fafc" r={0.3} />
      {(
        [
          [-2.0, 2.5, '#fde047'],
          [-1.5, 2.5, '#f9a8d4'],
          [-1.0, 2.5, '#86efac'],
          [-0.5, 2.5, '#93c5fd'],
          [-1.75, 2.0, '#fdba74'],
          [-0.9, 1.95, '#fde047'],
        ] as [number, number, string][]
      ).map(([x, y, c]) => (
        <Box key={`${x}${y}`} p={[x, y, -3.74]} s={[0.32, 0.32, 0.02]} c={c} />
      ))}

      <Desk p={[-6, 0, -2.3]} night={night} />
      <Desk p={[6.4, 0, -2.4]} night={night} flip={-1} />
      <Plant p={[8, 0, -3.2]} s={1.3} />
      <Plant p={[-8.1, 0, -3.2]} s={1} />

      {/* shelf with books */}
      <Box p={[-7.7, 1.5, -1]} s={[0.4, 3, 2.4]} c="#7a6a50" cast />
      {Array.from({ length: 6 }).map((_, i) => (
        <Box
          key={i}
          p={[-7.45, 1.05 + (i % 3) * 0.7, -1.7 + i * 0.28]}
          s={[0.2, 0.5, 0.2]}
          c={['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#06b6d4'][i]}
        />
      ))}

      {/* ceiling light bars */}
      {[-2.2, 2.2].map((x) => (
        <Box key={x} p={[x, 4.3, -1.2]} s={[2.4, 0.06, 0.4]} c="#ffffff" e="#ffffff" ei={night ? 1.2 : 0.8} />
      ))}
      {/* water cooler */}
      <Box p={[1.3, 0.55, -3.2]} s={[0.4, 1.1, 0.4]} c="#e5e7eb" cast />
      <Cyl p={[1.3, 1.3, -3.2]} r={0.17} h={0.4} c="#8ad0ff" e="#8ad0ff" ei={0.3} />
    </group>
  );
}

export function SceneEnvironment({ location, night }: { location: SceneId; night: boolean }) {
  if (location === 'street') return <Street night={night} />;
  if (location === 'office') return <Office night={night} />;
  return <Cafe night={night} />;
}
