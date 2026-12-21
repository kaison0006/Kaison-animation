import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { useStudio } from '../store';
import { computeShot } from './cameraShots';

export function CameraRig() {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(0, 1.15, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 1.75, 6.6));
  const desiredLook = useRef(new THREE.Vector3(0, 1.15, 0));

  useFrame((_, delta) => {
    const s = useStudio.getState();
    const { shot, targetId, startedAt } = s.stageCamera;
    const index = targetId ? s.project.cast.findIndex((c) => c.id === targetId) : -1;
    const result = computeShot(shot, index, s.project.cast.length, performance.now() - startedAt);
    desiredPos.current.set(...result.pos);
    desiredLook.current.set(...result.look);
    const k = 1 - Math.exp(-delta * 3.4);
    camera.position.lerp(desiredPos.current, k);
    look.current.lerp(desiredLook.current, k);
    camera.lookAt(look.current);
  });

  return null;
}
