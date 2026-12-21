import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group, Mesh } from 'three';
import { SLOTS } from '../constants';
import { useStudio } from '../store';
import type { AnimName, CharacterDef } from '../types';

const approach = (cur: number, target: number, dt: number, speed = 9): number =>
  cur + (target - cur) * (1 - Math.exp(-dt * speed));

interface Pose {
  headX: number;
  headY: number;
  headZ: number;
  bodyY: number;
  torsoX: number;
  aShX: number;
  aShZ: number;
  aElX: number;
  aElZ: number;
  bShX: number;
  bShZ: number;
  bElX: number;
  bElZ: number;
  browA: number;
  browB: number;
  browLift: number;
  smile: number;
}

function computePose(anim: AnimName, talking: boolean, t: number): Pose {
  const p: Pose = {
    headX: Math.sin(t * 1.3) * 0.02,
    headY: Math.sin(t * 0.7) * 0.05,
    headZ: 0,
    bodyY: 0,
    torsoX: 0,
    aShX: 0,
    aShZ: 0.07,
    aElX: -0.1,
    aElZ: 0,
    bShX: 0,
    bShZ: -0.07,
    bElX: -0.1,
    bElZ: 0,
    browA: 0,
    browB: 0,
    browLift: 0,
    smile: 0,
  };

  switch (anim) {
    case 'happy':
      p.bodyY = Math.abs(Math.sin(t * 5)) * 0.06;
      p.aShZ = 0.55 + Math.sin(t * 5) * 0.1;
      p.bShZ = -(0.55 + Math.sin(t * 5 + 0.6) * 0.1);
      p.aElX = -0.5;
      p.bElX = -0.5;
      p.browLift = 0.015;
      p.smile = 1;
      break;
    case 'angry':
      p.headY = Math.sin(t * 16) * 0.04;
      p.headX = 0.12;
      p.aShX = -0.35;
      p.bShX = -0.35;
      p.aShZ = 0.12;
      p.bShZ = -0.12;
      p.aElX = -1.35;
      p.bElX = -1.35;
      p.browA = 0.5;
      p.browB = -0.5;
      p.smile = 0;
      break;
    case 'sad':
      p.headX = 0.32;
      p.headY = Math.sin(t * 0.5) * 0.04;
      p.torsoX = 0.1;
      p.bodyY = -0.02;
      p.aShZ = 0.04;
      p.bShZ = -0.04;
      p.aElX = -0.05;
      p.bElX = -0.05;
      p.browA = -0.4;
      p.browB = 0.4;
      p.smile = -1;
      break;
    case 'wave':
      p.bShZ = -2.55;
      p.bElZ = Math.sin(t * 11) * 0.55;
      p.bElX = 0;
      p.headZ = 0.05;
      p.smile = 1;
      break;
    case 'nod':
      p.headX = 0.05 + Math.sin(t * 8) * 0.2;
      p.smile = 0.3;
      break;
    case 'shrug':
      p.aShZ = 0.5;
      p.bShZ = -0.5;
      p.aShX = -0.25;
      p.bShX = -0.25;
      p.aElX = -1.2;
      p.bElX = -1.2;
      p.headZ = 0.15;
      p.bodyY = 0.03;
      p.smile = -0.3;
      break;
    default:
      break;
  }

  if (talking) {
    p.headX += Math.sin(t * 5.3) * 0.04;
    p.headY += Math.sin(t * 2.7) * 0.07;
    if (anim === 'idle') {
      p.aShX = -0.25 + Math.sin(t * 3.1) * 0.1;
      p.aElX = -0.9 + Math.sin(t * 5.2) * 0.3;
      p.bShX = -0.15 + Math.sin(t * 2.6 + 1) * 0.1;
      p.bElX = -0.7 + Math.sin(t * 4.4 + 2) * 0.35;
    }
  }
  return p;
}

export function Character({ def, slot }: { def: CharacterDef; slot: number }) {
  const place = SLOTS[slot % SLOTS.length];

  const body = useRef<Group>(null);
  const torso = useRef<Group>(null);
  const head = useRef<Group>(null);
  const browA = useRef<Mesh>(null);
  const browB = useRef<Mesh>(null);
  const eyeA = useRef<Mesh>(null);
  const eyeB = useRef<Mesh>(null);
  const mouthLine = useRef<Mesh>(null);
  const mouthSmile = useRef<Mesh>(null);
  const mouthFrown = useRef<Mesh>(null);
  const mouthOpen = useRef<Mesh>(null);
  const shA = useRef<Group>(null);
  const elA = useRef<Group>(null);
  const shB = useRef<Group>(null);
  const elB = useRef<Group>(null);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime + slot * 1.7;
    const cs = useStudio.getState().charAnim[def.id] ?? { anim: 'idle' as AnimName, talking: false };
    const p = computePose(cs.anim, cs.talking, t);

    if (body.current) body.current.position.y = approach(body.current.position.y, p.bodyY, dt, 12);
    if (torso.current) torso.current.rotation.x = approach(torso.current.rotation.x, p.torsoX, dt, 6);
    if (head.current) {
      head.current.rotation.x = approach(head.current.rotation.x, p.headX, dt, 10);
      head.current.rotation.y = approach(head.current.rotation.y, p.headY, dt, 10);
      head.current.rotation.z = approach(head.current.rotation.z, p.headZ, dt, 8);
    }
    if (shA.current) {
      shA.current.rotation.x = approach(shA.current.rotation.x, p.aShX, dt, 8);
      shA.current.rotation.z = approach(shA.current.rotation.z, p.aShZ, dt, 8);
    }
    if (elA.current) {
      elA.current.rotation.x = approach(elA.current.rotation.x, p.aElX, dt, 9);
      elA.current.rotation.z = approach(elA.current.rotation.z, p.aElZ, dt, 12);
    }
    if (shB.current) {
      shB.current.rotation.x = approach(shB.current.rotation.x, p.bShX, dt, 8);
      shB.current.rotation.z = approach(shB.current.rotation.z, p.bShZ, dt, 8);
    }
    if (elB.current) {
      elB.current.rotation.x = approach(elB.current.rotation.x, p.bElX, dt, 9);
      elB.current.rotation.z = approach(elB.current.rotation.z, p.bElZ, dt, 12);
    }
    if (browA.current) {
      browA.current.rotation.z = approach(browA.current.rotation.z, p.browA, dt, 12);
      browA.current.position.y = approach(browA.current.position.y, 0.235 + p.browLift, dt, 12);
    }
    if (browB.current) {
      browB.current.rotation.z = approach(browB.current.rotation.z, p.browB, dt, 12);
      browB.current.position.y = approach(browB.current.position.y, 0.235 + p.browLift, dt, 12);
    }

    const blink = t % 3.7 > 3.58 ? 0.1 : cs.anim === 'angry' ? 0.75 : 1;
    if (eyeA.current) eyeA.current.scale.y = approach(eyeA.current.scale.y, blink, dt, 30);
    if (eyeB.current) eyeB.current.scale.y = approach(eyeB.current.scale.y, blink, dt, 30);

    const open = 0.25 + Math.abs(Math.sin(t * 12.5)) * 0.55 + Math.abs(Math.sin(t * 7.3)) * 0.2;
    if (mouthOpen.current) {
      mouthOpen.current.visible = cs.talking;
      mouthOpen.current.scale.y = open * 1.3;
    }
    if (mouthLine.current) {
      mouthLine.current.visible = !cs.talking && Math.abs(p.smile) <= 0.2;
      mouthLine.current.scale.x = cs.anim === 'angry' ? 0.8 : 1;
    }
    if (mouthSmile.current) mouthSmile.current.visible = !cs.talking && p.smile > 0.2;
    if (mouthFrown.current) mouthFrown.current.visible = !cs.talking && p.smile < -0.2;
  });

  const skin = <meshStandardMaterial color={def.skin} roughness={0.6} />;
  const hair = <meshStandardMaterial color={def.hair} roughness={0.9} />;
  const shirt = <meshStandardMaterial color={def.shirt} roughness={0.8} />;
  const dark = <meshStandardMaterial color="#120a0a" roughness={0.4} />;

  return (
    <group position={place.pos} rotation={[0, place.rot, 0]} scale={0.93}>
      <group ref={body}>
        {/* legs and shoes */}
        {[-0.1, 0.1].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.425, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.075, 0.085, 0.85, 14]} />
              <meshStandardMaterial color={def.pants} roughness={0.85} />
            </mesh>
            <mesh position={[x, 0.035, 0.04]} castShadow>
              <boxGeometry args={[0.13, 0.07, 0.25]} />
              <meshStandardMaterial color="#141414" roughness={0.6} />
            </mesh>
          </group>
        ))}

        <group ref={torso} position={[0, 0.85, 0]}>
          {/* torso */}
          <RoundedBox args={[0.46, 0.62, 0.26]} radius={0.08} smoothness={4} position={[0, 0.31, 0]} castShadow>
            {shirt}
          </RoundedBox>

          {/* neck */}
          <mesh position={[0, 0.66, 0]}>
            <cylinderGeometry args={[0.055, 0.06, 0.12, 12]} />
            {skin}
          </mesh>

          {/* arm A (local +x) */}
          <group ref={shA} position={[0.29, 0.57, 0]}>
            <mesh>
              <sphereGeometry args={[0.068, 14, 10]} />
              {shirt}
            </mesh>
            <mesh position={[0, -0.15, 0]} castShadow>
              <cylinderGeometry args={[0.056, 0.06, 0.3, 12]} />
              {shirt}
            </mesh>
            <group ref={elA} position={[0, -0.3, 0]}>
              <mesh position={[0, -0.14, 0]} castShadow>
                <cylinderGeometry args={[0.044, 0.05, 0.28, 12]} />
                {skin}
              </mesh>
              <mesh position={[0, -0.3, 0]}>
                <sphereGeometry args={[0.055, 12, 10]} />
                {skin}
              </mesh>
            </group>
          </group>

          {/* arm B (local -x) */}
          <group ref={shB} position={[-0.29, 0.57, 0]}>
            <mesh>
              <sphereGeometry args={[0.068, 14, 10]} />
              {shirt}
            </mesh>
            <mesh position={[0, -0.15, 0]} castShadow>
              <cylinderGeometry args={[0.056, 0.06, 0.3, 12]} />
              {shirt}
            </mesh>
            <group ref={elB} position={[0, -0.3, 0]}>
              <mesh position={[0, -0.14, 0]} castShadow>
                <cylinderGeometry args={[0.044, 0.05, 0.28, 12]} />
                {skin}
              </mesh>
              <mesh position={[0, -0.3, 0]}>
                <sphereGeometry args={[0.055, 12, 10]} />
                {skin}
              </mesh>
            </group>
          </group>

          {/* head */}
          <group ref={head} position={[0, 0.66, 0]}>
            <mesh position={[0, 0.17, 0]} scale={[1, 1.08, 1]} castShadow>
              <sphereGeometry args={[0.19, 24, 18]} />
              {skin}
            </mesh>
            {[-0.19, 0.19].map((x) => (
              <mesh key={x} position={[x, 0.16, 0]}>
                <sphereGeometry args={[0.03, 10, 8]} />
                {skin}
              </mesh>
            ))}
            <mesh position={[0, 0.135, 0.185]} scale={[1, 0.8, 0.8]}>
              <sphereGeometry args={[0.027, 10, 8]} />
              {skin}
            </mesh>

            <mesh ref={eyeA} position={[0.07, 0.19, 0.172]}>
              <sphereGeometry args={[0.026, 10, 8]} />
              {dark}
            </mesh>
            <mesh ref={eyeB} position={[-0.07, 0.19, 0.172]}>
              <sphereGeometry args={[0.026, 10, 8]} />
              {dark}
            </mesh>
            <mesh ref={browA} position={[0.07, 0.235, 0.165]}>
              <boxGeometry args={[0.075, 0.014, 0.012]} />
              {hair}
            </mesh>
            <mesh ref={browB} position={[-0.07, 0.235, 0.165]}>
              <boxGeometry args={[0.075, 0.014, 0.012]} />
              {hair}
            </mesh>

            <mesh ref={mouthLine} position={[0, 0.06, 0.168]}>
              <boxGeometry args={[0.07, 0.012, 0.01]} />
              <meshStandardMaterial color="#5a1f1f" roughness={0.5} />
            </mesh>
            <mesh ref={mouthSmile} position={[0, 0.095, 0.168]} rotation={[0, 0, Math.PI]} visible={false}>
              <torusGeometry args={[0.04, 0.0075, 6, 14, Math.PI]} />
              <meshStandardMaterial color="#5a1f1f" roughness={0.5} />
            </mesh>
            <mesh ref={mouthFrown} position={[0, 0.045, 0.168]} visible={false}>
              <torusGeometry args={[0.035, 0.0075, 6, 14, Math.PI]} />
              <meshStandardMaterial color="#5a1f1f" roughness={0.5} />
            </mesh>
            <mesh ref={mouthOpen} position={[0, 0.062, 0.166]} scale={[1.2, 0.4, 0.4]} visible={false}>
              <sphereGeometry args={[0.03, 12, 10]} />
              <meshStandardMaterial color="#2a0808" roughness={0.4} />
            </mesh>

            {def.hairStyle === 'short' && (
              <mesh position={[0, 0.17, -0.005]} rotation={[-0.45, 0, 0]} scale={[1, 1.08, 1]} castShadow>
                <sphereGeometry args={[0.2, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                {hair}
              </mesh>
            )}
            {def.hairStyle === 'long' && (
              <group>
                <mesh position={[0, 0.17, -0.005]} rotation={[-0.45, 0, 0]} scale={[1, 1.08, 1]} castShadow>
                  <sphereGeometry args={[0.2, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                  {hair}
                </mesh>
                <mesh position={[0, 0.02, -0.14]} castShadow>
                  <boxGeometry args={[0.38, 0.5, 0.1]} />
                  {hair}
                </mesh>
                {[-0.195, 0.195].map((x) => (
                  <mesh key={x} position={[x, 0.08, -0.05]}>
                    <boxGeometry args={[0.04, 0.4, 0.16]} />
                    {hair}
                  </mesh>
                ))}
              </group>
            )}
            {def.hairStyle === 'afro' && (
              <mesh position={[0, 0.25, -0.09]} scale={[1, 0.95, 1]} castShadow>
                <sphereGeometry args={[0.26, 22, 16]} />
                {hair}
              </mesh>
            )}
          </group>
        </group>
      </group>
    </group>
  );
}
