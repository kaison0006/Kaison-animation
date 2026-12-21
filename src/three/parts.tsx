export type V3 = [number, number, number];

interface BoxProps {
  p: V3;
  s: V3;
  c: string;
  e?: string;
  ei?: number;
  r?: number;
  rot?: V3;
  cast?: boolean;
}

export function Box({ p, s, c, e, ei = 1, r = 0.85, rot, cast = false }: BoxProps) {
  return (
    <mesh position={p} rotation={rot} castShadow={cast} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial
        color={c}
        roughness={r}
        emissive={e ?? '#000000'}
        emissiveIntensity={e ? ei : 0}
      />
    </mesh>
  );
}

interface CylProps {
  p: V3;
  r: number;
  h: number;
  c: string;
  rt?: number;
  e?: string;
  ei?: number;
  rot?: V3;
  cast?: boolean;
  seg?: number;
}

export function Cyl({ p, r, h, c, rt, e, ei = 1, rot, cast = false, seg = 18 }: CylProps) {
  return (
    <mesh position={p} rotation={rot} castShadow={cast} receiveShadow>
      <cylinderGeometry args={[rt ?? r, r, h, seg]} />
      <meshStandardMaterial color={c} roughness={0.8} emissive={e ?? '#000000'} emissiveIntensity={e ? ei : 0} />
    </mesh>
  );
}

interface BallProps {
  p: V3;
  r: number;
  c: string;
  sc?: V3;
  e?: string;
  ei?: number;
  cast?: boolean;
}

export function Ball({ p, r, c, sc, e, ei = 1, cast = false }: BallProps) {
  return (
    <mesh position={p} scale={sc} castShadow={cast} receiveShadow>
      <sphereGeometry args={[r, 20, 14]} />
      <meshStandardMaterial color={c} roughness={0.85} emissive={e ?? '#000000'} emissiveIntensity={e ? ei : 0} />
    </mesh>
  );
}

export function Chair({ p, rotY = 0, c = '#6b4423' }: { p: V3; rotY?: number; c?: string }) {
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <Box p={[0, 0.45, 0]} s={[0.46, 0.06, 0.46]} c={c} cast />
      <Box p={[0, 0.78, -0.21]} s={[0.46, 0.6, 0.05]} c={c} cast />
      {([-0.19, 0.19] as number[]).map((x) =>
        ([-0.19, 0.19] as number[]).map((z) => <Box key={`${x}${z}`} p={[x, 0.21, z]} s={[0.05, 0.42, 0.05]} c="#2b1b10" />),
      )}
    </group>
  );
}

export function Plant({ p, s = 1 }: { p: V3; s?: number }) {
  return (
    <group position={p} scale={s}>
      <Cyl p={[0, 0.25, 0]} r={0.22} rt={0.26} h={0.5} c="#b45f3c" cast />
      <Ball p={[0, 0.8, 0]} r={0.38} c="#2f8f4e" sc={[1, 1.25, 1]} cast />
      <Ball p={[0.18, 1.05, 0.08]} r={0.26} c="#3aa75f" cast />
      <Ball p={[-0.18, 0.95, -0.05]} r={0.24} c="#237a41" cast />
    </group>
  );
}

export function Lights({ night, strength = 1 }: { night: boolean; strength?: number }) {
  if (night) {
    return (
      <>
        <ambientLight intensity={0.42 * strength} color="#8a94ff" />
        <hemisphereLight args={['#5566ff', '#1a1030', 0.35 * strength]} />
        <directionalLight
          position={[-4, 7, 6]}
          intensity={0.7 * strength}
          color="#9fb0ff"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
        />
      </>
    );
  }
  return (
    <>
      <ambientLight intensity={0.6 * strength} />
      <hemisphereLight args={['#cfe6ff', '#b39a7a', 0.7 * strength]} />
      <directionalLight
        position={[5, 8, 6]}
        intensity={1.7 * strength}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
    </>
  );
}
