// Outdoor world and lighting: a sky that changes from morning to dusk, a ring road,
// sidewalks, a city skyline with neon trim, palm trees and street lamps.
import { useEffect, useMemo } from 'react';
import { Sky } from '@react-three/drei';
import * as THREE from 'three';
import { useGame } from '../../game/store';
import { getMaterials } from './materials';
import { box, cyl, sph, plane, merge, scaleUV } from './geo';

const PI = Math.PI;
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const C = (hex) => new THREE.Color(hex);

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Builds all static outdoor geometry once.
function buildWorld() {
  const flat = (w, d, x, z, y) => [plane(w, d), [x, y, z], [-PI / 2, 0, 0]];
  const asphalt = merge([flat(66, 7, 0, 27, -0.04), flat(66, 7, 0, -27, -0.04), flat(7, 47, 29, 0, -0.04), flat(7, 47, -29, 0, -0.04), flat(11, 3.3, -17.6, 20.9, -0.04), flat(11, 3.3, 17.6, 20.9, -0.04)]);
  const concrete = merge([
    flat(24, 7.5, 0, 18.85, -0.02),
    flat(66, 1.0, 0, 23.0, -0.02),
    flat(66, 1.0, 0, -23.0, -0.02),
    flat(1.0, 45, 25.0, 0, -0.02),
    flat(1.0, 45, -25.0, 0, -0.02),
    flat(72, 2, 0, 31.5, -0.02),
    flat(72, 2, 0, -31.5, -0.02),
    flat(2, 61, 33.5, 0, -0.02),
    flat(2, 61, -33.5, 0, -0.02),
  ]);
  const lines = [];
  for (let x = -30; x <= 30; x += 5) {
    if (Math.abs(x) > 3) lines.push(flat(2.2, 0.16, x, 27, -0.03));
    lines.push(flat(2.2, 0.16, x, -27, -0.03));
  }
  for (let z = -20; z <= 20; z += 5) lines.push(flat(0.16, 2.2, 29, z, -0.03), flat(0.16, 2.2, -29, z, -0.03));
  for (let i = 0; i < 7; i++) lines.push(flat(0.5, 5.6, -2.4 + i * 0.8, 27, -0.03));
  [-22, -19.2, -16.4, -13.6, 13.6, 16.4, 19.2, 22].forEach((x) => lines.push(flat(0.1, 3.0, x, 20.9, -0.03)));

  // Skyline: buildings on a grid outside the ring road.
  const r = seeded(42);
  const groups = [[], [], [], [], [], []];
  const neon = [[], [], []];
  for (let gx = -112; gx <= 112; gx += 16) {
    for (let gz = -112; gz <= 112; gz += 16) {
      if (Math.max(Math.abs(gx), Math.abs(gz)) < 44) continue;
      const w = 8 + r() * 5;
      const d = 8 + r() * 5;
      const tall = r() > 0.82;
      const h = tall ? 34 + r() * 42 : 9 + r() * 18;
      const x = gx + (r() - 0.5) * 4;
      const z = gz + (r() - 0.5) * 4;
      groups[Math.floor(r() * 6)].push([scaleUV(box(w, h, d), Math.max(w, d) / 12.8, h / 12.8), [x, h / 2 - 0.1, z]]);
      if (r() > 0.6) neon[Math.floor(r() * 3)].push([box(w + 0.3, 0.5, d + 0.3), [x, h - 1.6, z]]);
    }
  }

  // Palm trees
  const frond = merge([[sph(1, 6, 4), [0, -0.2, 0.9], [0.42, 0, 0], [0.18, 0.03, 0.95]]]);
  const trunks = [];
  const leaves = [];
  const palms = [[-9.6, 21.6], [9.6, 21.6], [-11.2, 16.6], [11.2, 16.6], [-24.6, 10], [-24.6, -6], [24.6, 10], [24.6, -6], [-14, -22.6], [0, -22.6], [14, -22.6], [-30, 31.6], [-12, 31.6], [12, 31.6], [30, 31.6], [33.6, 14], [33.6, -14], [-33.6, 14], [-33.6, -14]];
  palms.forEach(([x, z], i) => {
    const h = 4.2 + (i % 4) * 0.5;
    trunks.push([cyl(0.1, 0.17, h, 8), [x, h / 2, z], [0, 0, ((i % 3) - 1) * 0.04]]);
    for (let k = 0; k < 8; k++) leaves.push([frond, [x, h, z], [0, (k / 8) * PI * 2 + i, 0], 1 + (k % 2) * 0.15]);
  });

  // Street lamps
  const poles = [];
  const bulbs = [];
  const lamp = (x, z, ry) => {
    poles.push([cyl(0.06, 0.09, 5.4, 8), [x, 2.7, z]], [box(0.08, 0.08, 1.3), [x + Math.sin(ry) * 0.6, 5.35, z + Math.cos(ry) * 0.6], [0, ry, 0]]);
    bulbs.push([box(0.22, 0.06, 0.5), [x + Math.sin(ry) * 1.1, 5.28, z + Math.cos(ry) * 1.1], [0, ry, 0]]);
  };
  [-21, -7, 7, 21].forEach((x) => {
    lamp(x, 23.0, 0);
    lamp(x, -23.0, PI);
  });
  [-14, 0, 14].forEach((z) => {
    lamp(25.0, z, PI / 2);
    lamp(-25.0, z, -PI / 2);
  });

  return {
    asphalt,
    concrete,
    lines: merge(lines),
    buildings: groups.map((g) => (g.length ? merge(g) : null)),
    neon: neon.map((g) => (g.length ? merge(g) : null)),
    trunks: merge(trunks),
    leaves: merge(leaves),
    poles: merge(poles),
    bulbs: merge(bulbs),
    plinth: box(40.5, 0.5, 30.5),
  };
}

let WORLD = null;

export default function Environment({ quality }) {
  const M = getMaterials();
  if (!WORLD) WORLD = buildWorld();
  const W = WORLD;
  // Re-render the sky every 4 game minutes (cheap).
  const slot = useGame((s) => Math.floor(s.minutes / 4));
  const h = (slot * 4) / 60;

  const streetGlow = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), []);
  const neonMats = useMemo(() => [M.glowPink, M.glowCyan, M.glowYellow], [M]);
  const palmTrunk = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7a5a3a', roughness: 0.95 }), []);
  const palmLeaf = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2f8a3a', roughness: 0.8, side: THREE.DoubleSide }), []);

  const sky = useMemo(() => {
    const el = Math.max(0.03, 0.08 + Math.sin((PI * (h - 6)) / 13.2));
    const az = (PI * (h - 6)) / 13;
    const dir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
    const dusk = smooth(16.3, 19.1, h);
    const night = smooth(19.0, 20.0, h);
    return {
      dir,
      dusk,
      night,
      sunColor: C('#fff3dd').lerp(C('#ff9450'), dusk),
      sunPower: (2.6 - 1.7 * dusk) * (1 - night * 0.85),
      hemiSky: C('#d4e5ff').lerp(C('#ffb59c'), dusk).lerp(C('#3b2f6b'), night),
      hemiPower: 0.95 - 0.25 * dusk - 0.2 * night,
      fog: C('#cfe4f2').lerp(C('#f5b4a0'), dusk).lerp(C('#33275c'), night),
    };
  }, [h]);

  // City lights come on at dusk.
  useEffect(() => {
    const glow = sky.dusk * 0.9 + sky.night * 0.5;
    M.buildings.forEach((m) => {
      m.emissiveIntensity = glow;
    });
    const lampOn = 0.35 + sky.dusk * 2.4;
    streetGlow.color.setRGB(lampOn, lampOn * 0.92, lampOn * 0.75);
  }, [sky, M, streetGlow]);

  const shadowSize = quality === 'high' ? 2048 : 1024;

  return (
    <group>
      <Sky distance={4000} sunPosition={[sky.dir.x, sky.dir.y, sky.dir.z]} turbidity={4 + sky.dusk * 5} rayleigh={1.1 + sky.dusk * 2.2} mieCoefficient={0.006} mieDirectionalG={0.85} />
      <fog attach="fog" args={[sky.fog, 70, 260]} />

      <hemisphereLight args={[sky.hemiSky, '#5b5048', sky.hemiPower]} />
      <ambientLight intensity={0.2} />
      <directionalLight
        position={[sky.dir.x * 70, sky.dir.y * 70, sky.dir.z * 70]}
        intensity={sky.sunPower}
        color={sky.sunColor}
        castShadow={quality !== 'low'}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-camera-near={1}
        shadow-camera-far={160}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />

      {/* Ground */}
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.08, 0]} material={M.grass} receiveShadow>
        <planeGeometry args={[520, 520]} />
      </mesh>
      <mesh geometry={W.plinth} position={[0, -0.256, 0]} material={M.curb} />
      <mesh geometry={W.asphalt} material={M.asphalt} receiveShadow />
      <mesh geometry={W.concrete} material={M.concrete} receiveShadow />
      <mesh geometry={W.lines} material={M.laneLine} />

      {/* City */}
      {W.buildings.map((g, i) => g && <mesh key={i} geometry={g} material={M.buildings[i]} />)}
      {W.neon.map((g, i) => g && <mesh key={i} geometry={g} material={neonMats[i]} />)}
      <mesh geometry={W.trunks} material={palmTrunk} castShadow />
      <mesh geometry={W.leaves} material={palmLeaf} castShadow />
      <mesh geometry={W.poles} material={M.darkMetal} />
      <mesh geometry={W.bulbs} material={streetGlow} />
    </group>
  );
}
