// The office building: walls, framed glass partitions, doors and signs, floors, ceiling,
// facade and all furniture. Everything is generated from src/game/data/layout.js.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { getState, useGame } from '../../game/store';
import { live } from '../../game/systems/live';
import { WALLS, DOORS, FLOOR_ZONES, FURNITURE, WORKSTATIONS, CLUSTERS, PLAYER_DESK_ID, LIGHT_PANELS, POINT_LIGHTS, WALL_HEIGHT, SINK, footprintOf, seatFor } from '../../game/data/layout';
import { getMaterials, makeTextTexture, accentMaterial } from './materials';
import { box, plane, cyl, merge, scaleUV } from './geo';
import FurnitureItem, { Workstation, Piece } from './Furniture';

const PI = Math.PI;
const T = 0.25;
const WALL_MAT = { solid: 'wall', glass: 'glass', frosted: 'frosted', tile: 'tileWall', feature: 'feature' };
const ZONE_MAT = { carpet: 'carpet', wood: 'woodFloor', restTile: 'restTile', server: 'serverFloor', rug: 'rug', mat: 'mat' };

// Builds all static building geometry once (a handful of merged meshes).
function buildStatic() {
  const byMat = { wall: [], glass: [], frosted: [], tileWall: [], feature: [], frame: [], band: [] };
  WALLS.forEach((w) => {
    const h = w.y1 - w.y0;
    const yc = (w.y0 + w.y1) / 2;
    const alongX = w.w > w.d;
    const len = alongX ? w.w : w.d;
    const sized = (l, hh, th) => (alongX ? box(l, hh, th) : box(th, hh, l));
    byMat[WALL_MAT[w.kind]].push([box(w.w, h, w.d), [w.x, yc, w.z]]);
    const see = w.kind === 'glass' || w.kind === 'frosted';
    if (see) {
      // Aluminium frame: top rail, bottom rail and vertical mullions make the glass easy to see.
      byMat.frame.push([sized(len, 0.08, T + 0.06), [w.x, w.y1 - 0.04, w.z]]);
      byMat.frame.push([sized(len, 0.1, T + 0.06), [w.x, w.y0 + 0.05, w.z]]);
      const n = Math.max(1, Math.round(len / 1.7));
      for (let i = 0; i <= n; i++) {
        const o = -len / 2 + (i / n) * len;
        byMat.frame.push([alongX ? box(0.06, h, T + 0.06) : box(T + 0.06, h, 0.06), [w.x + (alongX ? o : 0), yc, w.z + (alongX ? 0 : o)]]);
      }
      // Frosted safety band at eye level on interior glass.
      if (w.kind === 'glass' && w.y0 === 0 && !w.window) {
        byMat.band.push([sized(len, 0.34, T + 0.014), [w.x, 1.2, w.z]]);
        byMat.band.push([sized(len, 0.04, T + 0.014), [w.x, 1.5, w.z]]);
      }
    } else if (w.y0 === 0) {
      byMat.frame.push([sized(len + 0.02, 0.1, w.kind === 'feature' ? w.d + 0.03 : T + 0.03), [w.x, 0.05, w.z]]);
    }
  });
  // Door frames
  DOORS.forEach((d) => {
    const along = d.axis === 'z';
    const half = d.width / 2;
    [-half, half].forEach((o) => byMat.frame.push([along ? box(T + 0.08, 2.3, 0.08) : box(0.08, 2.3, T + 0.08), [d.x + (along ? 0 : o), 1.15, d.z + (along ? o : 0)]]));
    byMat.frame.push([along ? box(T + 0.08, 0.1, d.width + 0.08) : box(d.width + 0.08, 0.1, T + 0.08), [d.x, 2.3, d.z]]);
  });
  // Entrance frame
  byMat.frame.push([box(0.1, 2.7, T + 0.1), [-1.65, 1.35, 15]], [box(0.1, 2.7, T + 0.1), [1.65, 1.35, 15]], [box(3.4, 0.12, T + 0.1), [0, 2.7, 15]]);

  const out = {};
  Object.keys(byMat).forEach((k) => {
    if (byMat[k].length) out[k] = merge(byMat[k]);
  });
  out.lights = merge(LIGHT_PANELS.map((p) => [box(1.5, 0.03, 0.5), [p.x, WALL_HEIGHT - 0.02, p.z]]));

  // Soft "contact shadows" under furniture so objects feel grounded.
  const blobs = [];
  FURNITURE.forEach((f) => {
    const fp = footprintOf(f);
    if (fp) blobs.push([plane(fp.w + 0.55, fp.d + 0.55), [f.x, 0.022, f.z], [-PI / 2, 0, 0]]);
  });
  CLUSTERS.forEach((c) => {
    const x0 = c.xs[0];
    const x1 = c.xs[c.xs.length - 1];
    blobs.push([plane(x1 - x0 + 2.6, 2.8), [(x0 + x1) / 2, 0.022, (c.z0 + c.z1) / 2], [-PI / 2, 0, 0]]);
  });
  WORKSTATIONS.forEach((w) => {
    const s = seatFor(w);
    blobs.push([plane(0.95, 0.95), [s.x, 0.024, s.z], [-PI / 2, 0, 0]]);
  });
  out.blobs = merge(blobs);
  out.zones = FLOOR_ZONES.map((z) => ({ kind: z.kind, geo: merge([[plane(z.w, z.d), [z.x, z.kind === 'rug' || z.kind === 'mat' ? 0.014 : 0.01, z.z], [-PI / 2, 0, 0]]]) }));
  out.facade = merge([
    [box(7, 0.14, 2.6), [0, 3.02, 16.4]],
    [cyl(0.07, 0.07, 3.0, 10), [-3.2, 1.5, 17.5]],
    [cyl(0.07, 0.07, 3.0, 10), [3.2, 1.5, 17.5]],
  ]);
  return out;
}

let STATIC = null;

function DoorSign({ d }) {
  const M = getMaterials();
  const map = useMemo(() => makeTextTexture(d.label, '#111827', '#f8fafc', '', 512, 104), [d.label]);
  const along = d.axis === 'z';
  const off = T / 2 + 0.05;
  const pos = along ? [d.x + d.face * off, 2.66, d.z] : [d.x, 2.66, d.z + d.face * off];
  const rot = along ? (d.face > 0 ? PI / 2 : -PI / 2) : d.face > 0 ? 0 : PI;
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <mesh material={M.frame} position={[0, 0, -0.012]}>
        <boxGeometry args={[1.56, 0.36, 0.02]} />
      </mesh>
      <mesh>
        <planeGeometry args={[1.5, 0.3]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
    </group>
  );
}

// Automatic sliding glass doors: they open when you walk up to them.
function EntranceDoors() {
  const M = getMaterials();
  const left = useRef();
  const right = useRef();
  const open = useRef(0);
  const frameGeo = useMemo(() => merge([[box(0.06, 2.62, 0.06), [-0.77, 0, 0]], [box(0.06, 2.62, 0.06), [0.77, 0, 0]], [box(1.6, 0.08, 0.06), [0, 1.27, 0]], [box(1.6, 0.12, 0.06), [0, -1.25, 0]], [box(1.5, 0.05, 0.065), [0, -0.1, 0]]]), []);
  useFrame((_, dt) => {
    const near = Math.hypot(live.x, live.z - 15) < 4.4;
    open.current += ((near ? 1 : 0) - open.current) * (1 - Math.exp(-Math.min(dt, 0.05) * 5));
    const x = 0.8 + open.current * 1.62;
    if (left.current) left.current.position.x = -x;
    if (right.current) right.current.position.x = x;
  });
  const leaf = (ref) => (
    <group ref={ref} position={[0, 1.33, 15]}>
      <mesh material={M.glass}>
        <boxGeometry args={[1.56, 2.6, 0.03]} />
      </mesh>
      <mesh geometry={frameGeo} material={M.frame} />
    </group>
  );
  return (
    <group>
      {leaf(left)}
      {leaf(right)}
    </group>
  );
}

// Water running from the tap while you wash your face.
function SinkWater() {
  const M = getMaterials();
  const ref = useRef();
  useFrame((state) => {
    const a = getState().action;
    const on = !!a && a.type === 'wash' && live.actionT > 0.5 && live.actionT < 4.3;
    if (ref.current) {
      ref.current.visible = on;
      ref.current.scale.x = 1 + Math.sin(state.clock.elapsedTime * 40) * 0.15;
    }
  });
  return (
    <mesh ref={ref} material={M.water} position={[SINK.x - 0.12, 1.0, SINK.z]} visible={false}>
      <cylinderGeometry args={[0.012, 0.016, 0.17, 8]} />
    </mesh>
  );
}

export default function Office({ company }) {
  const M = getMaterials();
  const accent = company.accent;
  const equipment = useGame((s) => s.equipment);
  if (!STATIC) {
    STATIC = buildStatic();
    ['carpet', 'woodFloor', 'restTile', 'serverFloor', 'rug', 'mat'].forEach((k) => {
      M[k].polygonOffset = true;
      M[k].polygonOffsetFactor = -1;
      M[k].polygonOffsetUnits = -1;
    });
  }
  const S = STATIC;
  const glowAccent = accentMaterial(accent);
  const signMap = useMemo(() => makeTextTexture(company.name.toUpperCase(), '#1a1512', accent, company.tagline, 1024, 300), [company.name, company.tagline, accent]);
  const facadeMap = useMemo(() => makeTextTexture(company.name.toUpperCase(), '#0b0720', accent, '', 1024, 140), [company.name, accent]);
  const roofGeo = useMemo(() => scaleUV(box(40.7, 0.4, 30.7), 1, 1), []);

  return (
    <group>
      {/* Floor, ceiling and roof */}
      <mesh rotation={[-PI / 2, 0, 0]} material={M.floor} receiveShadow>
        <planeGeometry args={[40, 30]} />
      </mesh>
      {S.zones.map((z, i) => (
        <mesh key={i} geometry={z.geo} material={M[ZONE_MAT[z.kind]]} receiveShadow />
      ))}
      <mesh rotation={[PI / 2, 0, 0]} position={[0, WALL_HEIGHT - 0.005, 0]} material={M.ceiling}>
        <planeGeometry args={[40, 30]} />
      </mesh>
      <mesh geometry={roofGeo} position={[0, WALL_HEIGHT + 0.2, 0]} material={M.roof} castShadow />
      <mesh geometry={S.lights} material={M.lightPanel} />
      <mesh geometry={S.blobs} material={M.blob} />

      {/* Walls, glass, frames */}
      <mesh geometry={S.wall} material={M.wall} castShadow receiveShadow />
      {S.tileWall && <mesh geometry={S.tileWall} material={M.tileWall} receiveShadow />}
      {S.feature && <mesh geometry={S.feature} material={M.feature} receiveShadow />}
      <mesh geometry={S.frame} material={M.frame} />
      <mesh geometry={S.band} material={M.band} renderOrder={2} />
      <mesh geometry={S.frosted} material={M.frosted} renderOrder={2} />
      <mesh geometry={S.glass} material={M.glass} renderOrder={3} />
      {DOORS.map((d) => (
        <DoorSign key={d.id} d={d} />
      ))}
      <EntranceDoors />
      <SinkWater />

      {/* Company branding: lobby wall, facade sign, accent light strips */}
      <mesh position={[0, 2.15, 5.76]}>
        <planeGeometry args={[5.2, 1.5]} />
        <meshBasicMaterial map={signMap} toneMapped={false} />
      </mesh>
      <mesh position={[0, 3.62, 15.135]}>
        <planeGeometry args={[9, 1.05]} />
        <meshBasicMaterial map={facadeMap} toneMapped={false} />
      </mesh>
      <mesh geometry={S.facade} material={M.darkMetal} castShadow />
      <mesh position={[0, 2.94, 16.4]} material={glowAccent}>
        <boxGeometry args={[6.8, 0.03, 2.4]} />
      </mesh>
      <mesh position={[0, 4.12, 15.14]} material={glowAccent}>
        <boxGeometry args={[40, 0.1, 0.03]} />
      </mesh>
      <mesh position={[-19.84, 0.14, 0]} material={glowAccent}>
        <boxGeometry args={[0.03, 0.05, 29.4]} />
      </mesh>
      <mesh position={[19.84, 0.14, 0]} material={glowAccent}>
        <boxGeometry args={[0.03, 0.05, 29.4]} />
      </mesh>
      <mesh position={[0, 3.36, 5.76]} material={glowAccent}>
        <boxGeometry args={[6, 0.04, 0.04]} />
      </mesh>

      {/* Interior lights (no shadows: cheap) */}
      {POINT_LIGHTS.map((p, i) => (
        <pointLight key={i} position={[p.x, 3.5, p.z]} color={p.color} intensity={p.power} distance={15} decay={2} />
      ))}

      {/* Furniture and workstations */}
      {FURNITURE.map((item, i) => (
        <FurnitureItem key={i} item={item} accent={accent} />
      ))}
      {WORKSTATIONS.map((ws, i) => (
        <Workstation key={ws.id} ws={ws} index={i} mine={ws.id === PLAYER_DESK_ID} equipment={equipment} accent={accent} />
      ))}
      {CLUSTERS.map((c) => (
        <Piece key={c.id} type="divider" arg={c.xs.length * 1.8} x={(c.xs[0] + c.xs[c.xs.length - 1]) / 2} z={(c.z0 + c.z1) / 2} />
      ))}
    </group>
  );
}
