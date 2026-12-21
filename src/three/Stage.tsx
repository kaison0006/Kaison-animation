import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import * as THREE from 'three';
import { stageCanvasRef } from '../engine/stageRef';
import { useStudio } from '../store';
import { CameraRig } from './CameraRig';
import { Character } from './Character';
import { SceneEnvironment } from './Scenes';

function Cast() {
  const cast = useStudio((s) => s.project.cast);
  return (
    <>
      {cast.map((c, i) => (
        <Character key={c.id} def={c} slot={i} />
      ))}
    </>
  );
}

export function Stage() {
  const scene = useStudio((s) => s.stageScene);
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ fov: 38, position: [0, 1.75, 6.6], near: 0.1, far: 300 }}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      onCreated={({ gl }) => {
        stageCanvasRef.current = gl.domElement;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <Suspense fallback={null}>
        <SceneEnvironment key={`${scene.location}-${scene.time}`} location={scene.location} night={scene.time === 'night'} />
      </Suspense>
      <Cast />
      <CameraRig />
    </Canvas>
  );
}
