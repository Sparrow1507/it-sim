// First-person hands. You see your own hand lift a cup, take a bite, or splash water on
// your face. The hands are attached to the camera and animated with simple keyframes.
import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getState, useGame } from '../../game/store';
import { live } from '../../game/systems/live';
import { cap, sph, cyl, rbox, merge } from './geo';

// Keyframes: [time, x, y, z, tilt]. Positions are in camera space (x right, y up, -z forward).
const REST = [0.3, -0.62, -0.3, 0];
const HOLD = [0.2, -0.24, -0.44, 0];
const MOUTH = [0.05, -0.13, -0.21, 0.75];
const SIP = [0.05, -0.11, -0.2, 1.0];
const TRACKS = {
  drink: [[0, ...REST], [0.55, ...HOLD], [1.05, ...MOUTH], [1.6, ...SIP], [2.0, ...HOLD], [2.45, ...MOUTH], [2.95, ...SIP], [3.3, ...HOLD], [3.6, ...REST]],
  eat: [[0, ...REST], [0.5, ...HOLD], [0.95, ...MOUTH], [1.3, ...MOUTH], [1.65, ...HOLD], [2.1, ...MOUTH], [2.45, ...MOUTH], [2.8, ...HOLD], [3.2, ...MOUTH], [3.5, ...MOUTH], [3.8, ...HOLD], [4.0, ...REST]],
  wash: [[0, 0.22, -0.6, -0.3, 0], [0.7, 0.06, -0.2, -0.44, 0], [1.5, 0.06, -0.21, -0.43, 0], [1.9, 0.055, -0.07, -0.17, 0.5], [2.3, 0.055, -0.06, -0.16, 0.5], [2.7, 0.06, -0.2, -0.44, 0], [3.2, 0.06, -0.21, -0.43, 0], [3.55, 0.055, -0.07, -0.17, 0.5], [3.95, 0.055, -0.06, -0.16, 0.5], [4.4, 0.22, -0.6, -0.3, 0], [5.8, 0.22, -0.6, -0.3, 0]],
};

const out = [0, 0, 0, 0];
function sample(track, t) {
  let i = 0;
  while (i < track.length - 2 && t > track[i + 1][0]) i += 1;
  const a = track[i];
  const b = track[i + 1];
  let u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1)));
  u = u * u * (3 - 2 * u);
  for (let k = 0; k < 4; k++) out[k] = a[k + 1] + (b[k + 1] - a[k + 1]) * u;
  return out;
}

export default function ViewModel() {
  const { camera } = useThree();
  const look = useGame((s) => s.profile.look);
  const root = useRef();
  const right = useRef();
  const left = useRef();
  const cup = useRef();
  const food = useRef();
  const liquid = useRef();

  const geo = useMemo(
    () => ({
      // Hand with fingers pointing forward (-z) and a forearm going back toward the body.
      hand: merge([[sph(1, 12, 8), [0, 0, -0.07], [0, 0, 0], [0.046, 0.022, 0.085]], [sph(1, 8, 6), [-0.045, 0, -0.03], [0, 0.5, 0], [0.016, 0.016, 0.04]]]),
      arm: merge([[cap(0.036, 0.42), [0, -0.07, 0.25], [1.25, 0, 0]]]),
      cup: merge([[cyl(0.037, 0.03, 0.1, 16), [0, 0.06, -0.075]], [rbox(0.012, 0.05, 0.03, 0.004), [0.045, 0.06, -0.075]]]),
      liquid: merge([[cyl(0.033, 0.033, 0.004, 16), [0, 0.106, -0.075]]]),
      food: merge([[rbox(0.1, 0.045, 0.09, 0.012), [0, 0.045, -0.08]]]),
    }),
    []
  );
  const mats = useMemo(
    () => ({
      skin: new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.6 }),
      sleeve: new THREE.MeshStandardMaterial({ color: look.top === 'polo' ? look.skin : look.topColor, roughness: 0.85 }),
      cup: new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.3 }),
      liquid: new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.2 }),
      food: new THREE.MeshStandardMaterial({ color: '#e2c28a', roughness: 0.8 }),
    }),
    [look.skin, look.top, look.topColor]
  );

  useFrame(() => {
    const a = getState().action;
    const g = root.current;
    if (!g) return;
    const track = a ? TRACKS[a.type] : null;
    if (!track) {
      g.visible = false;
      return;
    }
    g.visible = true;
    g.position.copy(camera.position);
    g.quaternion.copy(camera.quaternion);
    const t = live.actionT;
    const v = sample(track, t);
    right.current.position.set(v[0], v[1], v[2]);
    right.current.rotation.set(v[3], 0, a.type === 'wash' ? 0.5 : 0.15);
    const wash = a.type === 'wash';
    left.current.visible = wash;
    if (wash) {
      left.current.position.set(-v[0], v[1], v[2]);
      left.current.rotation.set(v[3], 0, -0.5);
    }
    cup.current.visible = a.type === 'drink';
    liquid.current.visible = a.type === 'drink';
    food.current.visible = a.type === 'eat';
    if (a.type === 'drink') mats.liquid.color.set(a.data.color || '#5a3a22');
    if (a.type === 'eat') {
      mats.food.color.set(a.data.color || '#e2c28a');
      const bites = t > 3.4 ? 3 : t > 2.3 ? 2 : t > 1.15 ? 1 : 0;
      food.current.scale.setScalar(1 - bites * 0.22);
    }
  });

  return (
    <group ref={root} visible={false}>
      <group ref={right}>
        <mesh geometry={geo.hand} material={mats.skin} />
        <mesh geometry={geo.arm} material={mats.sleeve} />
        <mesh ref={cup} geometry={geo.cup} material={mats.cup} />
        <mesh ref={liquid} geometry={geo.liquid} material={mats.liquid} />
        <mesh ref={food} geometry={geo.food} material={mats.food} />
      </group>
      <group ref={left} scale={[-1, 1, 1]}>
        <mesh geometry={geo.hand} material={mats.skin} />
        <mesh geometry={geo.arm} material={mats.sleeve} />
      </group>
    </group>
  );
}
