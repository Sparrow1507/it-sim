// A procedural human with rounded body parts, a face, hair, clothing details and an ID badge.
// Joints (hips, knees, spine, shoulders, elbows, neck) are groups; animations rotate them.
// Animations: idle, walk, talk, type, mouse, think, phone, drink, eat, stretch, tablet, wipe, deskStand.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { box, rbox, cyl, sph, cap, merge } from './geo';

const PI = Math.PI;
const L1 = 0.29; // upper arm length
const L2 = 0.3; // forearm length
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;

// Two-bone arm solver: returns [shoulder angle, elbow angle] so the hand reaches (ty, tz)
// measured from the shoulder (ty = up, tz = forward).
function ik(ty, tz, out, i) {
  const d = clamp(Math.hypot(ty, tz), 0.1, L1 + L2 - 0.004);
  const phi = Math.atan2(tz, -ty);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const e = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  out[i] = -(phi - a);
  out[i + 1] = -(PI - e);
}

let HG = null;
function geos() {
  if (HG) return HG;
  const strap = [
    [box(0.009, 0.3, 0.004), [-0.035, 0.355, 0.111], [0.06, 0, -0.2]],
    [box(0.009, 0.3, 0.004), [0.035, 0.355, 0.111], [0.06, 0, 0.2]],
  ];
  const card = [rbox(0.052, 0.068, 0.006, 0.004), [0, 0.19, 0.108]];
  const cap0 = () => [new THREE.SphereGeometry(0.112, 18, 10, 0, PI * 2, 0, PI * 0.52), [0, 0.118, -0.004], [-0.36, 0, 0], [0.94, 1.06, 1.03]];
  const brows = () => [
    [box(0.036, 0.008, 0.008), [-0.037, 0.151, 0.091], [0, 0, 0.08]],
    [box(0.036, 0.008, 0.008), [0.037, 0.151, 0.091], [0, 0, -0.08]],
  ];
  HG = {
    pelvis: merge([[cyl(0.168, 0.158, 0.19, 14), [0, 0, 0], [0, 0, 0], [1, 1, 0.68]]]),
    thigh: merge([[cap(0.078, 0.275), [0, -0.215, 0]]]),
    shin: merge([[cap(0.058, 0.285), [0, -0.2, 0]]]),
    shoe: merge([[rbox(0.1, 0.075, 0.25, 0.03), [0, -0.425, 0.045]]]),
    torso: merge([
      [cyl(0.185, 0.15, 0.44, 16), [0, 0.26, 0], [0, 0, 0], [1, 1, 0.62]],
      [sph(0.1, 14, 10), [0, 0.462, 0], [0, 0, 0], [2.0, 0.6, 0.8]],
      [sph(0.068, 10, 8), [-0.2, 0.445, 0]],
      [sph(0.068, 10, 8), [0.2, 0.445, 0]],
    ]),
    upperArm: merge([[cap(0.047, 0.2), [0, -0.145, 0]]]),
    foreArm: merge([[cap(0.04, 0.19), [0, -0.135, 0]]]),
    hand: merge([[sph(0.043, 10, 8), [0, -0.3, 0.005], [0, 0, 0], [0.82, 1.2, 0.52]]]),
    head: merge([
      [sph(0.105, 20, 16), [0, 0.115, 0], [0, 0, 0], [0.9, 1.1, 0.98]],
      [sph(0.022, 8, 6), [-0.094, 0.11, 0], [0, 0, 0], [0.5, 1, 0.8]],
      [sph(0.022, 8, 6), [0.094, 0.11, 0], [0, 0, 0], [0.5, 1, 0.8]],
      [rbox(0.022, 0.034, 0.028, 0.008), [0, 0.1, 0.103], [0.2, 0, 0]],
      [cyl(0.045, 0.052, 0.1, 10), [0, -0.012, 0]],
    ]),
    eyeWhite: merge([
      [sph(0.0135, 8, 6), [-0.037, 0.128, 0.0915], [0, 0, 0], [1.25, 0.8, 0.6]],
      [sph(0.0135, 8, 6), [0.037, 0.128, 0.0915], [0, 0, 0], [1.25, 0.8, 0.6]],
    ]),
    faceDark: merge([
      [sph(0.0078, 8, 6), [-0.037, 0.128, 0.0985], [0, 0, 0], [1, 1, 0.5]],
      [sph(0.0078, 8, 6), [0.037, 0.128, 0.0985], [0, 0, 0], [1, 1, 0.5]],
      [rbox(0.036, 0.007, 0.005, 0.002), [0, 0.066, 0.0935]],
    ]),
    hair: {
      short: merge([cap0(), ...brows()]),
      side: merge([cap0(), [rbox(0.13, 0.035, 0.05, 0.015), [0.025, 0.178, 0.075], [0.2, 0, -0.22]], ...brows()]),
      long: merge([cap0(), [rbox(0.2, 0.3, 0.07, 0.03), [0, -0.01, -0.075]], [cap(0.03, 0.17), [-0.098, 0.03, -0.01]], [cap(0.03, 0.17), [0.098, 0.03, -0.01]], ...brows()]),
      bun: merge([cap0(), [sph(0.052, 10, 8), [0, 0.2, -0.085]], ...brows()]),
    },
    // Clothing details. "dark" uses a darker shade of the top, "white" a white shirt/badge.
    detail: {
      hoodie: {
        dark: merge([[rbox(0.2, 0.09, 0.02, 0.008), [0, 0.14, 0.098]], [sph(0.09, 10, 8), [0, 0.5, -0.085], [0, 0, 0], [1.25, 0.62, 0.7]], ...strap]),
        white: merge([card]),
      },
      shirt: {
        dark: merge([[box(0.016, 0.36, 0.006), [0, 0.3, 0.113]], [box(0.07, 0.03, 0.03), [-0.045, 0.495, 0.07], [0, 0, -0.5]], [box(0.07, 0.03, 0.03), [0.045, 0.495, 0.07], [0, 0, 0.5]], ...strap]),
        white: merge([card]),
      },
      polo: {
        dark: merge([[box(0.03, 0.12, 0.006), [0, 0.42, 0.113]], [box(0.08, 0.03, 0.03), [-0.05, 0.495, 0.06], [0, 0, -0.5]], [box(0.08, 0.03, 0.03), [0.05, 0.495, 0.06], [0, 0, 0.5]], ...strap]),
        white: merge([card]),
      },
      blazer: {
        dark: merge([[box(0.05, 0.27, 0.012), [-0.06, 0.36, 0.111], [0, 0, -0.26]], [box(0.05, 0.27, 0.012), [0.06, 0.36, 0.111], [0, 0, 0.26]], [box(0.012, 0.012, 0.012), [0, 0.2, 0.108]], ...strap]),
        white: merge([[box(0.085, 0.25, 0.006), [0, 0.375, 0.108]], card]),
      },
    },
    mug: merge([[cyl(0.036, 0.03, 0.085, 12), [0, 0, 0], [PI / 2, 0, 0]], [box(0.012, 0.05, 0.03), [0.045, 0, 0]]]),
    phone: merge([[rbox(0.068, 0.14, 0.01, 0.006), [0, 0, 0]]]),
    food: merge([[rbox(0.1, 0.045, 0.09, 0.012), [0, 0, 0]]]),
    tablet: merge([[rbox(0.24, 0.012, 0.17, 0.006), [0, 0, 0]]]),
  };
  return HG;
}

const propMats = {};
function propMaterial(key, color, rough = 0.5) {
  if (!propMats[key]) propMats[key] = new THREE.MeshStandardMaterial({ color, roughness: rough });
  return propMats[key];
}

function makePose() {
  return { hipY: 0.9, hipZ: 0, thL: 0, thR: 0, shL: 0, shR: 0, spX: 0, spY: 0, aLx: 0, aLo: 0.06, fL: -0.12, aRx: 0, aRo: 0.06, fR: -0.12, hX: 0, hY: 0, hZ: 0 };
}

const tmp = [0, 0, 0, 0];

// Fills P with the target joint angles for the current animation.
// phase = walk cycle position, t = time in seconds, seatH = height of the seat surface.
function poseFor(P, anim, seated, phase, t, seatH) {
  P.hipY = 0.9;
  P.hipZ = 0;
  P.thL = 0;
  P.thR = 0;
  P.shL = 0.04;
  P.shR = 0.04;
  P.spX = 0;
  P.spY = 0;
  P.aLx = 0.03 + Math.sin(t * 1.1) * 0.015;
  P.aRx = 0.03 - Math.sin(t * 1.1) * 0.015;
  P.aLo = 0.07;
  P.aRo = 0.07;
  P.fL = -0.14;
  P.fR = -0.14;
  P.hX = 0;
  P.hY = 0;
  P.hZ = 0;

  if (seated) {
    P.hipY = seatH + 0.09;
    P.hipZ = -0.1;
    P.thL = -(PI / 2 - 0.2);
    P.thR = -(PI / 2 - 0.2);
    P.shL = PI / 2 - 0.2;
    P.shR = PI / 2 - 0.2;
    P.spX = 0.04;
  }
  // Where the hands rest: on the desk when seated, hanging when standing.
  const restY = seated ? -0.235 : -0.5;
  const restZ = seated ? 0.44 : 0.06;

  switch (anim) {
    case 'walk': {
      const s = Math.sin(phase);
      P.thL = s * 0.52;
      P.thR = -s * 0.52;
      P.shL = 0.1 + Math.max(0, -s) * 0.85;
      P.shR = 0.1 + Math.max(0, s) * 0.85;
      P.aLx = -s * 0.45;
      P.aRx = s * 0.45;
      P.fL = -0.3 - Math.max(0, s) * 0.25;
      P.fR = -0.3 - Math.max(0, -s) * 0.25;
      P.hipY = 0.9 + Math.abs(Math.cos(phase)) * 0.022 - 0.012;
      P.spX = 0.05;
      P.spY = s * 0.07;
      break;
    }
    case 'type':
    case 'deskStand': {
      const ty = anim === 'deskStand' ? -0.33 : -0.235;
      const tz = anim === 'deskStand' ? 0.35 : 0.46;
      ik(ty + Math.sin(t * 13) * 0.012, tz, tmp, 0);
      ik(ty + Math.sin(t * 11 + 1.3) * 0.012, tz, tmp, 2);
      P.aLx = tmp[0];
      P.fL = tmp[1];
      P.aRx = tmp[2];
      P.fR = tmp[3];
      P.aLo = -0.22;
      P.aRo = -0.22;
      P.spX = seated ? 0.07 : 0.05;
      // Eyes on the screen, with an occasional glance down at the keys.
      P.hX = 0.1 + (Math.sin(t * 0.45) > 0.86 ? 0.28 : 0);
      P.hY = Math.sin(t * 0.3) * 0.06;
      break;
    }
    case 'mouse': {
      ik(-0.235, 0.44, tmp, 0);
      ik(-0.235, 0.45 + Math.sin(t * 2.1) * 0.025, tmp, 2);
      P.aLx = tmp[0];
      P.fL = tmp[1];
      P.aRx = tmp[2];
      P.fR = tmp[3];
      P.aLo = -0.22;
      P.aRo = 0.3 + Math.sin(t * 1.7) * 0.06;
      P.spX = 0.05;
      P.hX = 0.08;
      P.hY = Math.sin(t * 0.8) * 0.08;
      break;
    }
    case 'think': {
      ik(restY, restZ, tmp, 0);
      ik(0.14, 0.15, tmp, 2);
      P.aLx = tmp[0];
      P.fL = tmp[1];
      P.aRx = tmp[2];
      P.fR = tmp[3];
      P.aLo = seated ? -0.2 : 0.06;
      P.aRo = -0.44;
      P.hZ = 0.1;
      P.hX = 0.08;
      P.spX = seated ? -0.03 : 0;
      break;
    }
    case 'phone': {
      ik(restY + Math.sin(t * 1.9) * 0.03, restZ, tmp, 0);
      ik(0.2, 0.07, tmp, 2);
      P.aLx = tmp[0];
      P.fL = tmp[1];
      P.aRx = tmp[2];
      P.fR = tmp[3];
      P.aLo = seated ? -0.15 : 0.08;
      P.aRo = -0.3;
      P.hZ = -0.12;
      P.hY = Math.sin(t * 0.5) * 0.15;
      P.hX = Math.sin(t * 2.3) * 0.03;
      P.spX = seated ? -0.06 : 0;
      break;
    }
    case 'drink':
    case 'eat': {
      const speed = anim === 'eat' ? 2.0 : 1.15;
      const r = clamp(Math.sin(t * speed) * 1.7, 0, 1);
      ik(restY, restZ, tmp, 0);
      ik(mix(seated ? -0.2 : -0.3, 0.15, r), mix(seated ? 0.4 : 0.24, 0.16, r), tmp, 2);
      P.aLx = tmp[0];
      P.fL = tmp[1];
      P.aRx = tmp[2];
      P.fR = tmp[3];
      P.aLo = seated ? -0.18 : 0.07;
      P.aRo = mix(-0.05, -0.46, r);
      P.hX = anim === 'eat' ? r * 0.14 : -r * 0.12;
      break;
    }
    case 'talk': {
      ik(-0.2 + Math.sin(t * 2.7 + 1) * 0.05, 0.27, tmp, 0);
      ik(-0.12 + Math.sin(t * 3.1) * 0.06, 0.3, tmp, 2);
      P.aLx = tmp[0];
      P.fL = tmp[1];
      P.aRx = tmp[2];
      P.fR = tmp[3];
      P.aLo = 0.05;
      P.aRo = 0.12 + Math.sin(t * 2.3) * 0.14;
      P.hY = Math.sin(t * 0.9) * 0.08;
      P.hX = Math.sin(t * 2.2) * 0.04;
      break;
    }
    case 'tablet': {
      ik(-0.17 + Math.max(0, Math.sin(t * 5)) * 0.02, 0.3, tmp, 0);
      ik(-0.2, 0.3, tmp, 2);
      P.aLx = tmp[0];
      P.fL = tmp[1];
      P.aRx = tmp[2];
      P.fR = tmp[3];
      P.aLo = -0.3;
      P.aRo = -0.22;
      P.hX = 0.36;
      P.hY = Math.sin(t * 0.4) * 0.05;
      break;
    }
    case 'wipe': {
      ik(-0.33, 0.34, tmp, 0);
      ik(-0.33, 0.42, tmp, 2);
      P.aLx = tmp[0];
      P.fL = tmp[1];
      P.aRx = tmp[2];
      P.fR = tmp[3];
      P.aLo = 0.1;
      P.aRo = Math.sin(t * 2.4) * 0.36;
      P.hX = 0.25;
      P.spX = 0.1;
      break;
    }
    case 'stretch': {
      P.aLx = -2.85;
      P.aRx = -2.85;
      P.aLo = 0.3;
      P.aRo = 0.3;
      P.fL = -0.3;
      P.fR = -0.3;
      P.spX = -0.14;
      P.hX = -0.25;
      break;
    }
    default: {
      // idle: breathe, shift weight and look around a little
      if (seated) {
        ik(restY, restZ - 0.06, tmp, 0);
        P.aLx = tmp[0];
        P.fL = tmp[1];
        P.aRx = tmp[0];
        P.fR = tmp[1];
        P.aLo = -0.15;
        P.aRo = -0.15;
      }
      P.hY = Math.sin(t * 0.37) * 0.28;
      P.hX = Math.sin(t * 0.23) * 0.04;
      P.spY = Math.sin(t * 0.31) * 0.03;
    }
  }
}

export default function Human({ look, animRef, scale = 1, badge = true }) {
  const G = geos();
  const hips = useRef();
  const legL = useRef();
  const legR = useRef();
  const kneeL = useRef();
  const kneeR = useRef();
  const torso = useRef();
  const armL = useRef();
  const armR = useRef();
  const foreL = useRef();
  const foreR = useRef();
  const head = useRef();
  const mug = useRef();
  const phone = useRef();
  const food = useRef();
  const tablet = useRef();
  const cur = useRef(makePose());
  const target = useRef(makePose());
  const phase = useRef(Math.random() * 6);
  const clock = useRef(Math.random() * 20);

  const mats = useMemo(() => {
    const topColor = new THREE.Color(look.topColor);
    return {
      skin: new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.6 }),
      hair: new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.75 }),
      top: new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.85 }),
      topDark: new THREE.MeshStandardMaterial({ color: topColor.clone().multiplyScalar(0.62), roughness: 0.8 }),
      white: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 }),
      pants: new THREE.MeshStandardMaterial({ color: look.bottomColor, roughness: 0.9 }),
      shoe: new THREE.MeshStandardMaterial({ color: '#15171c', roughness: 0.45 }),
      dark: new THREE.MeshStandardMaterial({ color: '#2a1512', roughness: 0.6 }),
    };
  }, [look.skin, look.hair, look.topColor, look.bottomColor]);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  const topType = G.detail[look.top] ? look.top : 'shirt';
  const sleeve = topType === 'polo' ? mats.skin : mats.top;
  const hairGeo = G.hair[look.hairStyle] || G.hair.short;

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const a = animRef ? animRef.current : null;
    const name = a ? a.name : 'idle';
    const seated = a ? !!a.seated : false;
    clock.current += dt;
    if (a && a.speed > 0.01) phase.current += dt * a.speed * 4.4;
    poseFor(target.current, name, seated, phase.current, clock.current, (a && a.seatH) || 0.48);
    const k = 1 - Math.exp(-dt * 9);
    const c = cur.current;
    const tg = target.current;
    for (const key in c) c[key] += (tg[key] - c[key]) * k;

    hips.current.position.set(0, c.hipY, c.hipZ);
    legL.current.rotation.x = c.thL;
    legR.current.rotation.x = c.thR;
    kneeL.current.rotation.x = c.shL;
    kneeR.current.rotation.x = c.shR;
    torso.current.rotation.set(c.spX, c.spY, 0);
    torso.current.scale.y = 1 + Math.sin(clock.current * 1.7) * 0.006;
    armL.current.rotation.set(c.aLx, 0, -c.aLo);
    armR.current.rotation.set(c.aRx, 0, c.aRo);
    foreL.current.rotation.x = c.fL;
    foreR.current.rotation.x = c.fR;
    head.current.rotation.set(c.hX, c.hY + (a ? a.lookYaw || 0 : 0), c.hZ);

    mug.current.visible = name === 'drink';
    phone.current.visible = name === 'phone';
    food.current.visible = name === 'eat';
    tablet.current.visible = name === 'tablet';
  });

  const leg = (ref, kneeRef, x) => (
    <group ref={ref} position={[x, -0.01, 0]}>
      <mesh geometry={G.thigh} material={mats.pants} castShadow />
      <group ref={kneeRef} position={[0, -0.43, 0]}>
        <mesh geometry={G.shin} material={mats.pants} castShadow />
        <mesh geometry={G.shoe} material={mats.shoe} />
      </group>
    </group>
  );

  return (
    <group scale={scale}>
      <group ref={hips} position={[0, 0.9, 0]}>
        <mesh geometry={G.pelvis} material={mats.pants} />
        {leg(legL, kneeL, -0.092)}
        {leg(legR, kneeR, 0.092)}
        <group ref={torso} position={[0, 0.05, 0]}>
          <mesh geometry={G.torso} material={mats.top} castShadow />
          <mesh geometry={G.detail[topType].dark} material={mats.topDark} visible={badge} />
          <mesh geometry={G.detail[topType].white} material={mats.white} />
          <group ref={armL} position={[-0.215, 0.44, 0]}>
            <mesh geometry={G.upperArm} material={mats.top} castShadow />
            <group ref={foreL} position={[0, -0.29, 0]}>
              <mesh geometry={G.foreArm} material={sleeve} />
              <mesh geometry={G.hand} material={mats.skin} />
            </group>
          </group>
          <group ref={armR} position={[0.215, 0.44, 0]}>
            <mesh geometry={G.upperArm} material={mats.top} castShadow />
            <group ref={foreR} position={[0, -0.29, 0]}>
              <mesh geometry={G.foreArm} material={sleeve} />
              <mesh geometry={G.hand} material={mats.skin} />
              <mesh ref={mug} geometry={G.mug} material={propMaterial('mug', '#f5f5f4', 0.3)} position={[0, -0.32, 0.045]} visible={false} />
              <mesh ref={phone} geometry={G.phone} material={propMaterial('phone', '#0f172a', 0.3)} position={[-0.03, -0.33, 0.02]} rotation={[0, PI / 2, 0]} visible={false} />
              <mesh ref={food} geometry={G.food} material={propMaterial('food', '#e2c28a', 0.8)} position={[0, -0.33, 0.04]} visible={false} />
              <mesh ref={tablet} geometry={G.tablet} material={propMaterial('tablet', '#111827', 0.3)} position={[-0.1, -0.33, 0.06]} rotation={[PI / 2 - 0.5, 0, 0]} visible={false} />
            </group>
          </group>
          <group ref={head} position={[0, 0.555, 0]}>
            <mesh geometry={G.head} material={mats.skin} castShadow />
            <mesh geometry={G.eyeWhite} material={mats.white} />
            <mesh geometry={G.faceDark} material={mats.dark} />
            <mesh geometry={hairGeo} material={mats.hair} />
          </group>
        </group>
      </group>
    </group>
  );
}
