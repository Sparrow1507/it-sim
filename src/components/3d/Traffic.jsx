// Cars driving around the block (visible through every window) plus a few parked cars.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getMaterials } from './materials';
import { box, rbox, cyl, merge } from './geo';

const PI = Math.PI;
const HX = 29; // road centre line (half width of the block)
const HZ = 27;
const R = 4.5; // corner radius
const COLORS = ['#f43f8e', '#22c1c3', '#f8fafc', '#facc15', '#ef4444', '#3b82f6', '#111827', '#fb923c', '#a3e635'];

// Position and direction at distance s along a rounded rectangle.
function ringPoint(s, hx, hz, out) {
  const sx = 2 * (hx - R);
  const sz = 2 * (hz - R);
  const arc = (PI * R) / 2;
  const total = 2 * sx + 2 * sz + 4 * arc;
  let u = ((s % total) + total) % total;
  const onArc = (cx, cz, a0) => {
    const a = a0 + (u / arc) * (PI / 2);
    out.x = cx + Math.cos(a) * R;
    out.z = cz + Math.sin(a) * R;
    out.dx = -Math.sin(a);
    out.dz = Math.cos(a);
  };
  if (u < sz) return void ((out.x = hx), (out.z = -hz + R + u), (out.dx = 0), (out.dz = 1));
  u -= sz;
  if (u < arc) return onArc(hx - R, hz - R, 0);
  u -= arc;
  if (u < sx) return void ((out.x = hx - R - u), (out.z = hz), (out.dx = -1), (out.dz = 0));
  u -= sx;
  if (u < arc) return onArc(-hx + R, hz - R, PI / 2);
  u -= arc;
  if (u < sz) return void ((out.x = -hx), (out.z = hz - R - u), (out.dx = 0), (out.dz = -1));
  u -= sz;
  if (u < arc) return onArc(-hx + R, -hz + R, PI);
  u -= arc;
  if (u < sx) return void ((out.x = -hx + R + u), (out.z = -hz), (out.dx = 1), (out.dz = 0));
  u -= sx;
  return onArc(hx - R, -hz + R, PI * 1.5);
}

function buildCar(van) {
  const wheels = [];
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => wheels.push([cyl(0.34, 0.34, 0.26, 14), [sx * 0.84, 0.34, sz * 1.38], [0, 0, PI / 2]])));
  const lights = (z, y) => [[box(0.36, 0.12, 0.04), [-0.6, y, z]], [box(0.36, 0.12, 0.04), [0.6, y, z]]];
  if (van) {
    return {
      paint: merge([[rbox(1.9, 1.5, 4.7, 0.14), [0, 1.08, 0]]]),
      glass: merge([[box(1.7, 0.5, 0.06), [0, 1.42, 2.34]], [box(1.92, 0.42, 1.5), [0, 1.42, 1.3]]]),
      dark: merge([...wheels, [box(1.92, 0.18, 4.72), [0, 0.36, 0]]]),
      head: merge(lights(2.37, 0.7)),
      tail: merge(lights(-2.37, 0.7)),
    };
  }
  return {
    paint: merge([[rbox(1.82, 0.52, 4.3, 0.14), [0, 0.6, 0]], [rbox(1.5, 0.1, 1.9, 0.04), [0, 1.36, -0.2]]]),
    glass: merge([[rbox(1.6, 0.5, 2.3, 0.12), [0, 1.06, -0.2]]]),
    dark: merge([...wheels, [box(1.84, 0.16, 4.34), [0, 0.36, 0]]]),
    head: merge(lights(2.16, 0.66)),
    tail: merge(lights(-2.16, 0.68)),
  };
}

function Car({ geo, paint, innerRef, position, rotation }) {
  const M = getMaterials();
  return (
    <group ref={innerRef} position={position} rotation={rotation}>
      <mesh geometry={geo.paint} material={paint} castShadow />
      <mesh geometry={geo.glass} material={M.carGlass} />
      <mesh geometry={geo.dark} material={M.rubber} />
      <mesh geometry={geo.head} material={M.headlight} />
      <mesh geometry={geo.tail} material={M.taillight} />
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, 0.03, 0]} material={M.blob}>
        <planeGeometry args={[3.2, 6]} />
      </mesh>
    </group>
  );
}

export default function Traffic({ count = 10 }) {
  const refs = useRef([]);
  const tmp = useRef({ x: 0, z: 0, dx: 0, dz: 1 });
  const geos = useMemo(() => [buildCar(false), buildCar(true)], []);
  const paints = useMemo(() => COLORS.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.55, envMapIntensity: 1.6 })), []);
  const cars = useMemo(() => {
    const list = [];
    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      list.push({ s: i * (212 / count) + (i % 3) * 7, speed: 7 + ((i * 37) % 5), dir, off: dir > 0 ? 1.7 : -1.7, van: i % 4 === 3, paint: i % COLORS.length });
    }
    return list;
  }, [count]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const p = tmp.current;
    cars.forEach((c, i) => {
      c.s += c.speed * c.dir * dt;
      ringPoint(c.s, HX + c.off, HZ + c.off, p);
      const g = refs.current[i];
      if (!g) return;
      g.position.set(p.x, -0.04, p.z);
      g.rotation.y = Math.atan2(p.dx * c.dir, p.dz * c.dir);
    });
  });

  return (
    <group>
      {cars.map((c, i) => (
        <Car key={i} geo={geos[c.van ? 1 : 0]} paint={paints[c.paint]} innerRef={(el) => (refs.current[i] = el)} />
      ))}
      {/* Parked cars beside the plaza */}
      <Car geo={geos[0]} paint={paints[5]} position={[-20.6, -0.04, 20.9]} rotation={[0, PI, 0]} />
      <Car geo={geos[1]} paint={paints[2]} position={[-15, -0.04, 20.9]} rotation={[0, PI, 0]} />
      <Car geo={geos[0]} paint={paints[4]} position={[17.8, -0.04, 20.9]} rotation={[0, PI, 0]} />
    </group>
  );
}
