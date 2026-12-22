// OFFICE LAYOUT (data only).
// Every wall, desk and chair position lives here. The 3D scene draws these,
// and the collision system uses the same numbers, so you never walk through furniture.
//
// Coordinates: x = left/right, z = front/back, y = height. 1 unit = 1 meter.
// The entrance faces south (large z). The plaza and road are outside, beyond z = 15.

export const BOUNDS = { minX: -19.6, maxX: 19.6, minZ: -14.6, maxZ: 21.6 };
export const PLAZA_HALF_WIDTH = 11; // how far left/right you can walk outside
export const SPAWN = { x: 0, z: 19.8, yaw: 0 };
export const WALL_HEIGHT = 4.2;
const T = 0.25; // wall thickness
const H = WALL_HEIGHT;

// Outer walls: solid bottom band, glass windows in the middle, solid top band.
function envelope(x, z, w, d) {
  return [
    { x, z, w, d, y0: 0, y1: 1.0, kind: 'solid' },
    { x, z, w, d, y0: 1.0, y1: 3.3, kind: 'glass', window: true },
    { x, z, w, d, y0: 3.3, y1: H, kind: 'solid' },
  ];
}
const wall = (x, z, w, d, kind, y0 = 0, y1 = H) => ({ x, z, w, d, y0, y1, kind });

export const WALLS = [
  ...envelope(-20, 0, T, 30), // west window wall
  ...envelope(20, 0, T, 30), // east window wall
  ...envelope(0, -15, 40, T), // back window wall
  // Front wall with the entrance (x between -1.6 and 1.6)
  wall(-10.8, 15, 18.4, T, 'solid'),
  wall(10.8, 15, 18.4, T, 'solid'),
  wall(0, 15, 3.2, T, 'solid', 2.7, H),

  // Manager cabin (glass), door on the east side
  wall(-12, -12.95, T, 4.1, 'glass'),
  wall(-12, -8.3, T, 2.6, 'glass'),
  wall(-12, -10.25, T, 1.3, 'glass', 2.3, H),
  wall(-16, -7, 8, T, 'glass'),

  // Meeting room (glass), door on the west side
  wall(12, -12.95, T, 4.1, 'glass'),
  wall(12, -8.3, T, 2.6, 'glass'),
  wall(12, -10.25, T, 1.3, 'glass', 2.3, H),
  wall(16, -7, 8, T, 'glass'),

  // Server room (solid), door on the east side
  wall(-13, 5.7, T, 3.4, 'solid'),
  wall(-13, 11.9, T, 6.2, 'solid'),
  wall(-13, 8.1, T, 1.4, 'solid', 2.3, H),
  wall(-16.5, 4, 7, T, 'solid'),

  // Restroom: frosted glass front with a wide doorway, tiled inner wall
  wall(-14, -4.25, T, 1.5, 'frosted'),
  wall(-14, -0.75, T, 1.5, 'frosted'),
  wall(-14, -2.5, T, 2.0, 'frosted', 2.3, H),
  wall(-17, -5, 6, T, 'solid'),
  wall(-17, 0, 6, T, 'solid'),
  wall(-19.7, -2.5, 0.2, 4.8, 'tile'),

  // Cafeteria (glass), entrance on the north side
  wall(9, 9, T, 12, 'glass'),
  wall(10.5, 3, 3, T, 'glass'),
  wall(17.1, 3, 5.8, T, 'glass'),
  wall(13.1, 3, 2.2, T, 'glass', 2.3, H),

  // Lobby feature wall behind reception
  wall(0, 5.6, 6, 0.3, 'feature', 0, 3.4),
];

// Doorways: used for door frames and the signs above them.
// axis 'z' = the wall runs along z (you walk through along x). face = which side the sign faces.
export const DOORS = [
  { id: 'manager', x: -12, z: -10.25, axis: 'z', width: 1.3, label: 'MANAGER', face: 1 },
  { id: 'meeting', x: 12, z: -10.25, axis: 'z', width: 1.3, label: 'MEETING ROOM', face: -1 },
  { id: 'server', x: -13, z: 8.1, axis: 'z', width: 1.4, label: 'SERVER ROOM', face: 1 },
  { id: 'restroom', x: -14, z: -2.5, axis: 'z', width: 2.0, label: 'RESTROOM', face: 1 },
  { id: 'cafe', x: 13.1, z: 3, axis: 'x', width: 2.2, label: 'CAFETERIA', face: -1 },
];

// Floor finishes (drawn slightly above the main floor).
export const FLOOR_ZONES = [
  { kind: 'carpet', x: -1.8, z: -4.1, w: 13.5, d: 5.2 },
  { kind: 'carpet', x: -1.8, z: -10.7, w: 11.5, d: 5.2 },
  { kind: 'wood', x: 14.5, z: 9, w: 10.75, d: 11.75 },
  { kind: 'restTile', x: -17, z: -2.5, w: 5.75, d: 4.75 },
  { kind: 'server', x: -16.5, z: 9.5, w: 6.75, d: 10.75 },
  { kind: 'rug', x: -10, z: 12.7, w: 5.6, d: 3.6 },
  { kind: 'mat', x: 0, z: 13.9, w: 3.0, d: 1.6 },
];

// Furniture that is not a workstation. "type" decides how it looks (see Furniture.jsx).
export const FURNITURE = [
  // Lobby and lounge
  { type: 'reception', x: 0, z: 8.2 },
  { type: 'bio_stand', x: 2.6, z: 11.8 },
  { type: 'sofa', x: -10.3, z: 14.1, rot: Math.PI },
  { type: 'coffee_table', x: -10.3, z: 12.6 },
  { type: 'armchair', x: -8.3, z: 12.6, rot: -Math.PI / 2 },
  { type: 'kiosk', x: -5.5, z: 14.2, rot: Math.PI },
  { type: 'board', x: -7.5, z: 14.84, rot: Math.PI, w: 1.9, h: 1.2, label: 'CAREER BOARD', sub: 'Profile · Salary · Jobs' },
  { type: 'plant', x: -12.3, z: 14.2 },
  { type: 'plant', x: -2.7, z: 14.3 },
  { type: 'plant', x: 2.7, z: 14.3 },
  { type: 'art', x: 5.5, z: 14.84, rot: Math.PI, v: 0 },
  { type: 'art', x: 8.0, z: 14.84, rot: Math.PI, v: 1 },

  // Open office extras
  { type: 'printer', x: 7.6, z: -4.6, rot: -Math.PI / 2 },
  { type: 'plant', x: -13.2, z: 2.0 },
  { type: 'plant', x: 8.2, z: 2.2 },
  { type: 'plant', x: 10.9, z: -6.2 },
  { type: 'plant', x: -10.9, z: -6.2 },

  // Server room
  { type: 'rack', x: -18.7, z: 5.5, rot: Math.PI / 2 },
  { type: 'rack', x: -18.7, z: 6.9, rot: Math.PI / 2 },
  { type: 'rack', x: -18.7, z: 8.3, rot: Math.PI / 2 },
  { type: 'rack', x: -18.7, z: 9.7, rot: Math.PI / 2 },
  { type: 'rack', x: -18.7, z: 11.1, rot: Math.PI / 2 },
  { type: 'rack', x: -18.7, z: 12.5, rot: Math.PI / 2 },

  // Cafeteria
  { type: 'cafe_counter', x: 14.5, z: 13.1 },
  { type: 'cafe_back', x: 14.5, z: 14.5 },
  { type: 'menu_board', x: 14.5, z: 14.84, rot: Math.PI },
  { type: 'fridge', x: 18.95, z: 14.3, rot: Math.PI },
  { type: 'vending', x: 9.75, z: 13.8, rot: Math.PI / 2 },
  { type: 'water_cooler', x: 19.3, z: 4.0, rot: -Math.PI / 2 },
  { type: 'round_table', x: 11.8, z: 6.0 },
  { type: 'round_table', x: 15.6, z: 6.0 },
  { type: 'round_table', x: 11.8, z: 9.6 },
  { type: 'round_table', x: 15.6, z: 9.6 },
  { type: 'cafe_chair', x: 10.8, z: 6.0, rot: Math.PI / 2 },
  { type: 'cafe_chair', x: 12.8, z: 6.0, rot: -Math.PI / 2 },
  { type: 'cafe_chair', x: 14.6, z: 6.0, rot: Math.PI / 2 },
  { type: 'cafe_chair', x: 16.6, z: 6.0, rot: -Math.PI / 2 },
  { type: 'cafe_chair', x: 10.8, z: 9.6, rot: Math.PI / 2 },
  { type: 'cafe_chair', x: 12.8, z: 9.6, rot: -Math.PI / 2 },
  { type: 'cafe_chair', x: 14.6, z: 9.6, rot: Math.PI / 2 },
  { type: 'cafe_chair', x: 16.6, z: 9.6, rot: -Math.PI / 2 },
  { type: 'pendant', x: 11.8, z: 6.0 },
  { type: 'pendant', x: 15.6, z: 6.0 },
  { type: 'pendant', x: 11.8, z: 9.6 },
  { type: 'pendant', x: 15.6, z: 9.6 },
  { type: 'plant', x: 19.3, z: 12.3 },
  { type: 'plant', x: 9.7, z: 3.7 },

  // Meeting room
  { type: 'meeting_table', x: 16, z: -11 },
  { type: 'chair', x: 14.8, z: -12.1, rot: 0 },
  { type: 'chair', x: 16, z: -12.1, rot: 0 },
  { type: 'chair', x: 17.2, z: -12.1, rot: 0 },
  { type: 'chair', x: 14.8, z: -9.9, rot: Math.PI },
  { type: 'chair', x: 16, z: -9.9, rot: Math.PI },
  { type: 'chair', x: 17.2, z: -9.9, rot: Math.PI },
  { type: 'tv_stand', x: 19.2, z: -11, rot: -Math.PI / 2 },
  { type: 'plant', x: 12.8, z: -14.2 },

  // Manager cabin
  { type: 'manager_desk', x: -15.5, z: -11.5 },
  { type: 'chair', x: -15.5, z: -12.2, rot: 0 },
  { type: 'cafe_chair', x: -16.2, z: -10.3, rot: Math.PI },
  { type: 'cafe_chair', x: -14.8, z: -10.3, rot: Math.PI },
  { type: 'bookshelf', x: -19.3, z: -9.6, rot: Math.PI / 2 },
  { type: 'plant', x: -12.8, z: -7.8 },

  // Restroom
  { type: 'sink_counter', x: -19.15, z: -2.5 },
  { type: 'stalls', x: -16.2, z: -4.2 },

  // Outside
  { type: 'planter', x: -6.5, z: 16.6 },
  { type: 'planter', x: 6.5, z: 16.6 },
  { type: 'bench', x: -6.5, z: 19.4 },
  { type: 'bench', x: 6.5, z: 19.4 },
];

// Workstations: two "bench" clusters. Each cluster has two rows of desks facing each other.
// s = which side the person sits on (+1 = sits toward +z, -1 = sits toward -z).
export const CLUSTERS = [
  { id: 'A', z0: -3.6, z1: -4.6, xs: [-5.4, -3.6, -1.8, 0, 1.8] },
  { id: 'B', z0: -10.2, z1: -11.2, xs: [-4.5, -2.7, -0.9, 0.9] },
];
export const WORKSTATIONS = [];
CLUSTERS.forEach((c) => {
  c.xs.forEach((x, i) => {
    WORKSTATIONS.push({ id: `${c.id}0-${i}`, x, z: c.z0, s: 1 });
    WORKSTATIONS.push({ id: `${c.id}1-${i}`, x, z: c.z1, s: -1 });
  });
});
export const PLAYER_DESK_ID = 'A0-3';
export const AMBIENT_DESKS = ['A0-0', 'A0-4', 'A1-1', 'A1-4', 'B0-1', 'B0-2', 'B1-0', 'B1-3'];

export function seatFor(w) {
  return { x: w.x, z: w.z + 0.62 * w.s, rot: w.s > 0 ? Math.PI : 0 };
}
export function getWorkstation(id) {
  return WORKSTATIONS.find((w) => w.id === id) || null;
}

const playerSeat = seatFor(getWorkstation(PLAYER_DESK_ID));
// Camera poses used by short first-person animations.
export const DESK_POSE = { x: playerSeat.x, y: 1.2, z: playerSeat.z - 0.02, yaw: 0, pitch: -0.1 };
export const SINK = { x: -19.15, z: -1.7 };
export const WASH_POSE = { x: SINK.x + 0.74, y: 1.5, z: SINK.z, yaw: Math.PI / 2, pitch: -0.8 };

// Things the player can press E on (people are added automatically in Player.jsx).
export const INTERACTABLES = [
  { id: 'workstation', label: 'Sit at your workstation', x: playerSeat.x, z: playerSeat.z - 0.3, r: 1.9 },
  { id: 'biometric', label: 'Biometric attendance', x: 2.6, z: 11.8, r: 1.8 },
  { id: 'cafe', label: 'Order at the cafeteria counter', x: 14.5, z: 12.4, r: 2.0 },
  { id: 'water', label: 'Drink water (free)', x: 19.0, z: 4.0, r: 1.7 },
  { id: 'kiosk', label: 'IT Store kiosk', x: -5.5, z: 13.6, r: 1.6 },
  { id: 'career-board', label: 'Career dashboard', x: -7.5, z: 14.2, r: 1.7 },
  { id: 'server', label: 'Inspect the server racks', x: -17.4, z: 9.0, r: 2.0 },
  { id: 'wash', label: 'Wash your face', x: SINK.x + 0.5, z: SINK.z, r: 1.5 },
  { id: 'meeting', label: 'Join the team stand-up', x: 16, z: -9.0, r: 2.2 },
  { id: 'exit', label: 'Go home (end the day)', x: 0, z: 20.6, r: 1.7 },
];

// Ceiling light panels (visual) and a few real lights (cheap, no shadows).
export const LIGHT_PANELS = [];
[-16, -8, 0, 8, 16].forEach((x) => [-11.5, -4, 3.5, 10.5].forEach((z) => LIGHT_PANELS.push({ x, z })));
export const POINT_LIGHTS = [
  { x: 0, z: 10.5, color: '#fff1dc', power: 9 },
  { x: -8.5, z: 11, color: '#ffe6c9', power: 7 },
  { x: -2, z: -3.5, color: '#fff4e6', power: 10 },
  { x: -2, z: -10.5, color: '#fff4e6', power: 9 },
  { x: -16, z: -11, color: '#ffe9d1', power: 7 },
  { x: 16, z: -11, color: '#ffe9d1', power: 7 },
  { x: 14.5, z: 8.5, color: '#ffd9a8', power: 10 },
  { x: -16.5, z: 9, color: '#9fd0ff', power: 7 },
  { x: -17, z: -2.5, color: '#f2fbff', power: 6 },
];

// Footprints (width along x, depth along z) for furniture that blocks walking.
const FOOT = {
  reception: [4.4, 1.0],
  bio_stand: [0.45, 0.45],
  sofa: [2.3, 0.95],
  coffee_table: [1.1, 0.6],
  armchair: [0.9, 0.9],
  kiosk: [0.8, 0.6],
  plant: [0.55, 0.55],
  printer: [0.8, 0.7],
  rack: [0.7, 0.9],
  cafe_counter: [7.0, 0.9],
  cafe_back: [7.0, 0.6],
  fridge: [0.9, 0.8],
  vending: [1.0, 0.8],
  water_cooler: [0.45, 0.45],
  round_table: [1.0, 1.0],
  cafe_chair: [0.45, 0.45],
  chair: [0.5, 0.5],
  meeting_table: [3.6, 1.4],
  tv_stand: [1.6, 0.5],
  manager_desk: [2.4, 1.0],
  bookshelf: [1.8, 0.45],
  sink_counter: [0.9, 3.2],
  stalls: [3.6, 1.5],
  planter: [2.6, 0.9],
  bench: [1.9, 0.6],
};

export function footprintOf(item) {
  const f = FOOT[item.type];
  if (!f) return null;
  let [w, d] = f;
  if (item.rot && Math.abs(Math.sin(item.rot)) > 0.5) [w, d] = [d, w];
  return { w, d };
}

const box = (x, z, w, d) => ({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });

// Every rectangle the player cannot walk through.
export const COLLIDERS = [
  ...WALLS.filter((w) => w.y0 === 0).map((w) => box(w.x, w.z, w.w, w.d)),
  ...FURNITURE.map((f) => {
    const fp = footprintOf(f);
    return fp ? box(f.x, f.z, fp.w, fp.d) : null;
  }).filter(Boolean),
  ...CLUSTERS.map((c) => {
    const x0 = c.xs[0] - 0.8;
    const x1 = c.xs[c.xs.length - 1] + 0.8;
    return { minX: x0, maxX: x1, minZ: c.z1 - 0.4, maxZ: c.z0 + 0.4 };
  }),
  ...WORKSTATIONS.map((w) => {
    const seat = seatFor(w);
    return box(seat.x, seat.z, 0.5, 0.5);
  }),
];
