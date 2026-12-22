// The 3D canvas: creates the WebGL scene and places the world, office, staff and player in it.
import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { useGame, getState } from '../../game/store';
import { getCompany, COMPANIES } from '../../game/data/companies';
import { SPAWN } from '../../game/data/layout';
import { CONFIG } from '../../game/config';
import { objectiveFor } from '../../game/systems/objective';
import { live } from '../../game/systems/live';
import Environment from './Environment';
import Office from './Office';
import Traffic from './Traffic';
import Staff from './Staff';
import Player from './Player';
import ViewModel from './ViewModel';

// Soft reflections on glass, metal and polished floors (generated, no image download).
function Reflections() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.32;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

// Bloom: lights, screens and neon glow softly (Medium and High quality only).
function Effects() {
  const { gl, scene, camera, size } = useThree();
  const composer = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    const c = new EffectComposer(gl, target);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.55, 1.05));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera]);
  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio());
    composer.setSize(size.width, size.height);
  }, [composer, gl, size]);
  useEffect(() => () => composer.dispose(), [composer]);
  useFrame(() => composer.render(), 1);
  return null;
}

// A floating marker above your current objective.
function Beacon({ color }) {
  const group = useRef();
  const timer = useRef(1);
  const pos = useRef({ x: 0, z: 0 });
  useFrame((state, dt) => {
    timer.current += dt;
    if (timer.current > 0.4) {
      timer.current = 0;
      const o = objectiveFor(getState());
      pos.current = o;
    }
    const g = group.current;
    if (!g) return;
    const d = Math.hypot(pos.current.x - live.x, pos.current.z - live.z);
    g.visible = d > 2.2 && getState().uiMode === 'none';
    g.position.set(pos.current.x, 2.35 + Math.sin(state.clock.elapsedTime * 2.2) * 0.12, pos.current.z);
    g.rotation.y = state.clock.elapsedTime * 1.4;
  });
  return (
    <group ref={group}>
      <mesh>
        <octahedronGeometry args={[0.2, 0]} />
        <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(1.8)} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.2, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 2.0, 6]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} depthWrite={false} />
      </mesh>
    </group>
  );
}

export default function GameCanvas() {
  const companyId = useGame((s) => s.companyId);
  const quality = useGame((s) => s.quality);
  const company = getCompany(companyId) || COMPANIES[0];
  const dpr = quality === 'high' ? [1, 2] : quality === 'medium' ? [1, 1.5] : 1;

  return (
    <Canvas
      key={quality}
      className="game-canvas"
      shadows={quality !== 'low'}
      dpr={dpr}
      camera={{ fov: 70, near: 0.06, far: 420, position: [SPAWN.x, CONFIG.EYE_HEIGHT, SPAWN.z] }}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
    >
      <Reflections />
      <Environment quality={quality} />
      <Office company={company} />
      <Traffic count={quality === 'low' ? 5 : 10} />
      <Staff />
      <Player />
      <ViewModel />
      <Beacon color={company.accent} />
      {quality !== 'low' && <Effects />}
    </Canvas>
  );
}
