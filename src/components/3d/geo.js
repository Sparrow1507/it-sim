// Geometry helpers. We build objects from simple shapes and MERGE them into one mesh per material.
// Fewer meshes = fewer draw calls = smoother frame rate on average laptops.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (rt, rb, h, seg = 12) => new THREE.CylinderGeometry(rt, rb, h, seg);
export const sph = (r, ws = 12, hs = 10) => new THREE.SphereGeometry(r, ws, hs);
export const cap = (r, len, seg = 10) => new THREE.CapsuleGeometry(r, len, 4, seg);
export const plane = (w, h) => new THREE.PlaneGeometry(w, h);

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

// parts: list of [geometry, position?, rotation?, scale?]. Returns ONE merged geometry.
export function merge(parts) {
  const list = [];
  parts.forEach((part) => {
    if (!part) return;
    const [g, p = [0, 0, 0], r = [0, 0, 0], s = 1] = part;
    const c = g.index ? g.toNonIndexed() : g.clone();
    Object.keys(c.attributes).forEach((k) => {
      if (k !== 'position' && k !== 'normal' && k !== 'uv') c.deleteAttribute(k);
    });
    const sv = typeof s === 'number' ? [s, s, s] : s;
    _e.set(r[0], r[1], r[2]);
    _q.setFromEuler(_e);
    _m.compose(_p.set(p[0], p[1], p[2]), _q, _s.set(sv[0], sv[1], sv[2]));
    c.applyMatrix4(_m);
    list.push(c);
    g.dispose();
  });
  const out = mergeGeometries(list, false);
  list.forEach((c) => c.dispose());
  return out;
}

// Multiplies the texture coordinates (used to tile textures by real-world size).
export function scaleUV(g, su, sv) {
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return g;
}

export function lerpAngle(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
