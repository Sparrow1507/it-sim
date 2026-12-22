// First-person player: WASD to walk, Shift to sprint, Space to jump, mouse to look,
// collision with walls, furniture and people, and detection of things you can press E on.
// Also moves the camera during short animations (sitting down, washing your face).
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CONFIG } from '../../game/config';
import { getState, setState, finishAction } from '../../game/store';
import { BOUNDS, COLLIDERS, INTERACTABLES, SPAWN, PLAZA_HALF_WIDTH, DESK_POSE, WASH_POSE } from '../../game/data/layout';
import { NPCS } from '../../game/data/npcs';
import { live } from '../../game/systems/live';
import { collideCircle } from '../../game/systems/collision';
import { runInteraction } from '../../game/systems/interactions';
import { playSound } from '../../game/systems/audio';
import { lerpAngle } from './geo';

const isTyping = (e) => {
  const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
  return tag === 'input' || tag === 'textarea' || tag === 'select';
};
const mix = (a, b, t) => a + (b - a) * t;

export default function Player() {
  const { camera } = useThree();
  const keys = useRef({});
  const vel = useRef({ x: 0, z: 0, y: 0 });
  const height = useRef(0);
  const look = useRef({ yaw: SPAWN.yaw, pitch: 0 });
  const bob = useRef(0);
  const stepAt = useRef(0);
  const scanTimer = useRef(0);
  const spawnSeen = useRef(-1);
  const blend = useRef(0);
  const pose = useRef({ ...DESK_POSE });

  useEffect(() => {
    const onKeyDown = (e) => {
      const s = getState();
      if (s.screen !== 'game') return;
      if (e.code === 'Escape' && s.uiMode === 'none') {
        setState({ paused: true, uiMode: 'pause' });
        if (document.pointerLockElement) document.exitPointerLock();
        return;
      }
      if (isTyping(e) || s.uiMode !== 'none') return;
      if (e.code === 'Space') e.preventDefault();
      keys.current[e.code] = true;
      if (e.code === 'KeyE' && !e.repeat) {
        const near = getState().nearby;
        if (near) runInteraction(near.id);
      }
      if (e.code === 'KeyH' && !e.repeat) setState({ hudVisible: !s.hudVisible });
    };
    const onKeyUp = (e) => {
      keys.current[e.code] = false;
    };
    const onMouseMove = (e) => {
      if (!document.pointerLockElement) return;
      const s = getState();
      if (s.uiMode !== 'none') return;
      const sens = CONFIG.MOUSE_SENSITIVITY * (s.sensitivity || 1);
      look.current.yaw -= e.movementX * sens;
      look.current.pitch = Math.max(-1.25, Math.min(1.25, look.current.pitch - e.movementY * sens));
    };
    const onLockChange = () => {
      const locked = !!document.pointerLockElement;
      const s = getState();
      // Pressing Esc releases the mouse: open the pause menu.
      if (!locked && s.locked && s.screen === 'game' && s.uiMode === 'none') setState({ locked, paused: true, uiMode: 'pause' });
      else setState({ locked });
    };
    const onBlur = () => {
      keys.current = {};
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('pointerlockchange', onLockChange);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onLockChange);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Finds the closest thing the player is near and roughly facing.
  const scan = () => {
    const fx = -Math.sin(look.current.yaw);
    const fz = -Math.cos(look.current.yaw);
    let best = null;
    let bestD = Infinity;
    const check = (id, label, x, z, r) => {
      const dx = x - live.x;
      const dz = z - live.z;
      const d = Math.hypot(dx, dz);
      if (d > r) return;
      const facing = (dx * fx + dz * fz) / (d || 1);
      if (d > 1.2 && facing < 0.25) return;
      if (d < bestD) {
        bestD = d;
        best = { id, label };
      }
    };
    INTERACTABLES.forEach((i) => check(i.id, i.label, i.x, i.z, i.r));
    NPCS.forEach((n) => {
      const p = live.npcs[n.id];
      if (p) check(`npc:${n.id}`, `Talk to ${n.name} · ${n.role}`, p.x, p.z, CONFIG.INTERACT_RANGE);
    });
    const prev = getState().nearby;
    if ((prev ? prev.id : null) !== (best ? best.id : null)) setState({ nearby: best });
  };

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const s = getState();

    // Start position when a new day or a loaded game begins.
    if (s.spawnKey !== spawnSeen.current) {
      spawnSeen.current = s.spawnKey;
      live.x = SPAWN.x;
      live.z = SPAWN.z;
      look.current.yaw = SPAWN.yaw;
      look.current.pitch = 0;
      vel.current = { x: 0, z: 0, y: 0 };
      height.current = 0;
      blend.current = 0;
    }

    if (live.debugLook) {
      look.current.yaw = live.debugLook.yaw;
      look.current.pitch = live.debugLook.pitch || 0;
      live.debugLook = null;
    }

    // Short animations run on a timer.
    if (s.action && s.uiMode === 'action') {
      live.actionT += dt;
      if (live.actionT >= s.action.duration) finishAction();
    }

    const active = s.uiMode === 'none' && s.screen === 'game' && !s.paused;
    const k = keys.current;
    let fw = 0;
    let rt = 0;
    if (active) {
      if (k.KeyW || k.ArrowUp) fw += 1;
      if (k.KeyS || k.ArrowDown) fw -= 1;
      if (k.KeyD || k.ArrowRight) rt += 1;
      if (k.KeyA || k.ArrowLeft) rt -= 1;
    }
    const moving = fw !== 0 || rt !== 0;
    const len = Math.hypot(fw, rt) || 1;
    const sprint = active && moving && (k.ShiftLeft || k.ShiftRight) && s.energy > 5;
    const speed = CONFIG.WALK_SPEED * (sprint ? CONFIG.SPRINT_MULTIPLIER : 1) * (s.energy < 15 ? 0.75 : 1);

    const yaw = look.current.yaw;
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);
    const dirX = moving ? (fx * fw + rx * rt) / len : 0;
    const dirZ = moving ? (fz * fw + rz * rt) / len : 0;

    const acc = 1 - Math.exp(-dt * 10);
    vel.current.x += (dirX * speed - vel.current.x) * acc;
    vel.current.z += (dirZ * speed - vel.current.z) * acc;

    let nx = live.x + vel.current.x * dt;
    let nz = live.z + vel.current.z * dt;
    const fixed = collideCircle(nx, nz, CONFIG.PLAYER_RADIUS, COLLIDERS);
    nx = fixed.x;
    nz = fixed.z;
    // Do not walk through people.
    for (const id in live.npcs) {
      const p = live.npcs[id];
      const dx = nx - p.x;
      const dz = nz - p.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.58 && d > 0.001) {
        nx = p.x + (dx / d) * 0.58;
        nz = p.z + (dz / d) * 0.58;
      }
    }
    nz = Math.max(BOUNDS.minZ, Math.min(BOUNDS.maxZ, nz));
    const maxX = nz > 15.3 ? PLAZA_HALF_WIDTH : BOUNDS.maxX;
    nx = Math.max(-maxX, Math.min(maxX, nx));
    live.x = nx;
    live.z = nz;
    live.yaw = yaw;

    // Jump
    if (active && k.Space && height.current <= 0.001) vel.current.y = CONFIG.JUMP_SPEED;
    vel.current.y -= 9.8 * dt;
    height.current = Math.max(0, height.current + vel.current.y * dt);
    if (height.current === 0 && vel.current.y < 0) vel.current.y = 0;

    // Head bob and footsteps
    const walking = Math.hypot(vel.current.x, vel.current.z) > 0.3 && height.current === 0;
    bob.current += dt * (walking ? (sprint ? 11.5 : 8) : 0);
    const bobY = walking ? Math.sin(bob.current) * (sprint ? 0.045 : 0.028) : 0;
    if (walking && bob.current - stepAt.current > Math.PI) {
      stepAt.current = bob.current;
      playSound('step');
    }

    // Camera: normal first-person view, blended with a fixed pose while sitting or washing.
    let target = null;
    if (s.uiMode === 'os' || (s.action && s.action.type === 'sit')) target = DESK_POSE;
    else if (s.action && s.action.type === 'wash') target = WASH_POSE;
    if (target) {
      const p = pose.current;
      const pitchGoal = target === WASH_POSE && live.actionT > 4.3 ? 0.02 : target.pitch;
      if (blend.current < 0.02) Object.assign(p, target, { pitch: pitchGoal });
      p.x = target.x;
      p.y = target.y;
      p.z = target.z;
      p.yaw = target.yaw;
      p.pitch += (pitchGoal - p.pitch) * (1 - Math.exp(-dt * 5));
    }
    blend.current += ((target ? 1 : 0) - blend.current) * (1 - Math.exp(-dt * 5.5));
    const b = blend.current * blend.current * (3 - 2 * blend.current);
    const p = pose.current;
    const eye = CONFIG.EYE_HEIGHT + bobY + height.current;
    camera.position.set(mix(live.x, p.x, b), mix(eye, p.y, b), mix(live.z, p.z, b));
    camera.rotation.set(mix(look.current.pitch, p.pitch, b), lerpAngle(yaw, p.yaw, b), 0, 'YXZ');

    scanTimer.current += dt;
    if (scanTimer.current > 0.1) {
      scanTimer.current = 0;
      if (active) scan();
    }
  });

  return null;
}
