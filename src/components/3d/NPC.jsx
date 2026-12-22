// An office character with behaviour:
//  - 'sit'    works at a desk, switching between typing, mouse, thinking, phone, coffee...
//             and may walk to the cafeteria for lunch, eat, then walk back.
//  - 'patrol' walks a route, pausing to talk, drink or check a tablet.
//  - 'stand'  stays at a post (reception, cafeteria counter).
// Everyone turns their head toward you, and faces you while talking to you.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import Human from './Human';
import { getMaterials } from './materials';
import { lerpAngle } from './geo';
import { live } from '../../game/systems/live';
import { getState } from '../../game/store';

const WALK_SPEED = 1.3; // meters per second (a relaxed office walk)
const WORK_ANIMS = ['type', 'type', 'mouse', 'type', 'type', 'mouse', 'think', 'type', 'drink', 'type', 'phone', 'stretch'];
const DURATION = { type: [4, 9], mouse: [3, 6], think: [3, 5], drink: [5, 6], phone: [6, 10], stretch: [2.2, 2.8], tablet: [6, 10], idle: [3, 6], wipe: [4, 7], deskStand: [5, 9], talk: [3, 5], eat: [8, 12] };
const rand = (a, b) => a + Math.random() * (b - a);

function initState(npc) {
  const start = npc.mode === 'patrol' ? npc.route[0] : npc.mode === 'sit' ? npc.seat : npc.pos;
  return {
    x: start.x,
    z: start.z,
    rot: npc.mode === 'sit' ? npc.seat.rot : npc.rot || 0,
    idx: 0,
    pause: npc.mode === 'patrol' ? rand(0.5, 3) : 0,
    pauseAnim: 'idle',
    face: null,
    phase: 'home', // home | toLunch | lunch | toHome
    path: null,
    sub: (npc.anims && npc.anims[0]) || 'type',
    subTime: rand(1, 6),
  };
}

// Moves toward a point. Returns true when it has arrived.
function walkTo(s, a, target, dt) {
  const dx = target.x - s.x;
  const dz = target.z - s.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.08) return true;
  const step = Math.min(d, WALK_SPEED * dt);
  s.x += (dx / d) * step;
  s.z += (dz / d) * step;
  s.rot = lerpAngle(s.rot, Math.atan2(dx, dz), 1 - Math.exp(-dt * 7));
  a.name = 'walk';
  a.speed = WALK_SPEED;
  a.seated = false;
  return false;
}

export default function NPC({ npc, named = true }) {
  const M = getMaterials();
  const group = useRef();
  const anim = useRef({ name: 'idle', speed: 0, lookYaw: 0, seated: npc.mode === 'sit', seatH: npc.seatH || 0.48 });
  const st = useRef(null);
  if (!st.current) st.current = initState(npc);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const s = st.current;
    const a = anim.current;
    const gs = getState();
    const minutes = gs.minutes;
    const talking = named && gs.dialogue && gs.dialogue.npcId === npc.id;
    const dxp = live.x - s.x;
    const dzp = live.z - s.z;
    const distP = Math.hypot(dxp, dzp);
    a.speed = 0;

    const nextSub = (list) => {
      s.subTime -= dt;
      if (s.subTime <= 0) {
        s.sub = list[Math.floor(Math.random() * list.length)];
        const d = DURATION[s.sub] || [3, 6];
        s.subTime = rand(d[0], d[1]);
      }
      return s.sub;
    };

    if (npc.mode === 'sit') {
      const L = npc.lunch;
      const lunchTime = !!L && minutes >= L.from && minutes < L.to;
      if (s.phase === 'home') {
        a.seated = true;
        s.x = npc.seat.x;
        s.z = npc.seat.z;
        s.rot = lerpAngle(s.rot, npc.seat.rot, 1 - Math.exp(-dt * 8));
        a.name = talking ? 'talk' : nextSub(npc.anims || WORK_ANIMS);
        if (lunchTime && !talking) {
          s.phase = 'toLunch';
          s.path = [...L.path, L.seat];
          s.idx = 0;
        }
      } else if (s.phase === 'toLunch' || s.phase === 'toHome') {
        if (talking) {
          a.name = 'talk';
          a.seated = false;
        } else if (walkTo(s, a, s.path[s.idx], dt)) {
          s.idx += 1;
          if (s.idx >= s.path.length) s.phase = s.phase === 'toLunch' ? 'lunch' : 'home';
        }
      } else {
        // At the cafeteria table.
        a.seated = true;
        s.x = L.seat.x;
        s.z = L.seat.z;
        s.rot = lerpAngle(s.rot, L.seat.rot, 1 - Math.exp(-dt * 8));
        a.name = talking ? 'talk' : nextSub(['eat', 'eat', 'drink', 'idle']);
        if (!lunchTime && !talking) {
          s.phase = 'toHome';
          s.path = [...[...L.path].reverse(), npc.seat];
          s.idx = 0;
        }
      }
    } else if (npc.mode === 'patrol') {
      a.seated = false;
      if (talking) {
        a.name = 'talk';
      } else if (s.pause > 0) {
        s.pause -= dt;
        a.name = s.pauseAnim;
      } else if (walkTo(s, a, npc.route[s.idx], dt)) {
        const stop = npc.route[s.idx];
        s.pause = stop.pause || 0;
        s.pauseAnim = stop.anim || 'idle';
        s.face = stop.face !== undefined ? stop.face : null;
        s.idx = (s.idx + 1) % npc.route.length;
      }
    } else {
      a.seated = false;
      a.name = talking ? 'talk' : nextSub(npc.anims || ['idle']);
    }

    // Body facing: toward the player while talking or when they come close (if standing).
    if (a.name !== 'walk' && !a.seated) {
      let want = npc.mode === 'stand' ? npc.rot || 0 : s.face !== null ? s.face : s.rot;
      if (talking || (distP < 2.6 && npc.mode !== 'stand')) want = Math.atan2(dxp, dzp);
      s.rot = lerpAngle(s.rot, want, 1 - Math.exp(-dt * 4));
    }

    // Head follows the player when nearby.
    let lookTarget = 0;
    if (distP < 4.2 && a.name !== 'walk') {
      let rel = Math.atan2(dxp, dzp) - s.rot;
      while (rel > Math.PI) rel -= Math.PI * 2;
      while (rel < -Math.PI) rel += Math.PI * 2;
      if (Math.abs(rel) < 1.9) lookTarget = Math.max(-1.1, Math.min(1.1, rel));
    }
    a.lookYaw += (lookTarget - a.lookYaw) * (1 - Math.exp(-dt * 5));

    group.current.position.set(s.x, 0, s.z);
    group.current.rotation.y = s.rot;
    if (named) live.npcs[npc.id] = { x: s.x, z: s.z };
  });

  return (
    <group ref={group}>
      <Human look={npc.look} animRef={anim} scale={npc.scale || 1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={M.blob}>
        <planeGeometry args={[1.0, 1.0]} />
      </mesh>
    </group>
  );
}
