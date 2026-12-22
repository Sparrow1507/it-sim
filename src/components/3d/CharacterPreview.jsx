// A small 3D portrait of the character, used on the creation screen and the profile.
import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import Human from './Human';

function Turntable({ children }) {
  const group = useRef();
  useFrame((state) => {
    if (group.current) group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.5;
  });
  return <group ref={group}>{children}</group>;
}

export default function CharacterPreview({ look, height = 320 }) {
  const anim = useRef({ name: 'idle', speed: 0, lookYaw: 0 });
  return (
    <div style={{ height, width: '100%' }}>
      <Canvas
        camera={{ position: [0, 1.15, 3.1], fov: 30 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <hemisphereLight args={['#ffffff', '#334155', 1.0]} />
        <directionalLight position={[2, 3, 2]} intensity={1.6} />
        <pointLight position={[-2, 1.5, 2]} intensity={6} color="#f472b6" distance={8} />
        <Turntable>
          <group position={[0, -0.02, 0]} scale={1.15}>
            <Human look={look} animRef={anim} />
          </group>
        </Turntable>
      </Canvas>
    </div>
  );
}
