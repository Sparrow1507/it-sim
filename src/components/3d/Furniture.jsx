// Procedural furniture. Each piece is described as lists of simple shapes per material,
// then merged into one mesh per material (fast to draw, built only once).
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { box, rbox, cyl, sph, merge } from './geo';
import { getMaterials, makeTextTexture, accentMaterial } from './materials';
import { seatFor } from '../../game/data/layout';

const PI = Math.PI;
const NO_SHADOW = new Set(['glass', 'water', 'lightPanel', 'glowWarm', 'glowCyan', 'rackLed', 'rackAmber', 'lampGlow', 'accent', 'paper', 'mirror']);
const built = {};

const monitorParts = (x, y, z, ry = 0) => [
  [cyl(0.11, 0.12, 0.015, 16), [x, y + 0.008, z]],
  [box(0.04, 0.22, 0.03), [x, y + 0.11, z - 0.012 * Math.cos(ry)], [0, ry, 0]],
  [rbox(0.62, 0.37, 0.025, 0.01), [x, y + 0.34, z], [0, ry, 0]],
];

const legs4 = (w, d, h, r = 0.018) => [
  [cyl(r, r, h, 8), [-w / 2, h / 2, -d / 2]],
  [cyl(r, r, h, 8), [w / 2, h / 2, -d / 2]],
  [cyl(r, r, h, 8), [-w / 2, h / 2, d / 2]],
  [cyl(r, r, h, 8), [w / 2, h / 2, d / 2]],
];

function plantParts() {
  // One leaf, tilted up and outward; copies are then turned around the stem.
  const leafGeo = merge([[sph(0.15, 8, 6), [0, 0.05, 0.16], [-0.6, 0, 0], [0.8, 0.16, 1.5]]]);
  const leaf = [];
  const leafDark = [];
  for (let i = 0; i < 11; i++) (i % 2 ? leafDark : leaf).push([leafGeo, [0, 0.58 + i * 0.085, 0], [0, i * 2.4, 0], 1.05 - i * 0.03]);
  return { leaf, leafDark };
}

// Every furniture type: returns { materialName: [parts] }. Front of the object is +z unless noted.
const DEFS = {
  chair: () => {
    const base = [[cyl(0.03, 0.03, 0.32, 8), [0, 0.24, 0]]];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2;
      base.push([box(0.045, 0.03, 0.3), [Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15], [0, a, 0]]);
      base.push([sph(0.03, 6, 6), [Math.sin(a) * 0.29, 0.03, Math.cos(a) * 0.29]]);
    }
    return {
      fabric: [[rbox(0.48, 0.08, 0.46, 0.03), [0, 0.44, 0]], [rbox(0.44, 0.52, 0.07, 0.03), [0, 0.82, -0.23], [-0.1, 0, 0]]],
      plastic: [
        [box(0.05, 0.03, 0.26), [-0.26, 0.64, 0]],
        [box(0.05, 0.03, 0.26), [0.26, 0.64, 0]],
        [box(0.03, 0.2, 0.03), [-0.26, 0.54, -0.06]],
        [box(0.03, 0.2, 0.03), [0.26, 0.54, -0.06]],
        [box(0.06, 0.24, 0.04), [0, 0.52, -0.25]],
      ],
      darkMetal: base,
    };
  },
  cafe_chair: () => ({
    wood: [[rbox(0.42, 0.04, 0.42, 0.015), [0, 0.46, 0]], [rbox(0.4, 0.28, 0.03, 0.012), [0, 0.8, -0.19], [-0.08, 0, 0]]],
    darkMetal: [...legs4(0.36, 0.36, 0.45, 0.014), [cyl(0.012, 0.012, 0.36, 6), [-0.18, 0.64, -0.185]], [cyl(0.012, 0.012, 0.36, 6), [0.18, 0.64, -0.185]]],
  }),
  // Desk with a computer. The person sits on the +z side. v = small variations.
  desk: (v) => ({
    deskTop: [[rbox(1.62, 0.04, 0.8, 0.012), [0, 0.74, 0]]],
    darkMetal: [[box(0.05, 0.72, 0.62), [-0.76, 0.36, 0]], [box(0.05, 0.72, 0.62), [0.76, 0.36, 0]], [box(1.46, 0.05, 0.03), [0, 0.62, -0.3]]],
    whiteBody: [[rbox(0.38, 0.5, 0.5, 0.012), [-0.52, 0.27, 0.04]]],
    plastic: [
      [rbox(0.42, 0.02, 0.14, 0.006), [-0.02, 0.77, 0.2]],
      [rbox(0.06, 0.03, 0.1, 0.012), [0.36, 0.775, 0.2]],
      [box(0.18, 0.4, 0.42), [0.56, 0.2, -0.05]],
      ...monitorParts(0, 0.76, -0.3),
      v === 2 ? [rbox(0.2, 0.012, 0.14, 0.004), [-0.5, 0.768, -0.16], [0, 0.3, 0]] : null,
    ],
    ceramic: v !== 1 ? [[cyl(0.036, 0.03, 0.085, 12), [-0.46, 0.803, 0.2]]] : [],
    paper: v !== 0 ? [[box(0.21, 0.006, 0.297), [0.6, 0.764, 0.12], [0, 0.25, 0]], [box(0.21, 0.006, 0.297), [0.62, 0.769, 0.1], [0, -0.1, 0]]] : [],
  }),
  monitor: () => ({ plastic: monitorParts(0, 0.76, 0) }),
  reception: () => ({
    wood: [[box(4.4, 1.08, 0.08), [0, 0.54, 0.46]], [box(0.08, 1.08, 1.0), [-2.16, 0.54, 0]], [box(0.08, 1.08, 1.0), [2.16, 0.54, 0]]],
    whiteBody: [[box(4.2, 0.04, 0.62), [0, 1.0, -0.14]], [box(4.2, 0.98, 0.1), [0, 0.5, 0.36]]],
    marble: [[rbox(4.5, 0.05, 0.42, 0.012), [0, 1.105, 0.31]]],
    plastic: [...monitorParts(-0.6, 1.02, -0.02, PI), [rbox(0.42, 0.02, 0.14, 0.006), [0, 1.03, -0.3]], [rbox(0.16, 0.05, 0.2, 0.01), [0.7, 1.045, -0.2]]],
    accent: [[box(4.2, 0.05, 0.02), [0, 0.16, 0.51]], [box(4.2, 0.02, 0.02), [0, 0.98, 0.51]]],
  }),
  sofa: () => ({
    sofa: [[rbox(2.3, 0.3, 0.9, 0.06), [0, 0.27, 0]], [rbox(2.3, 0.5, 0.22, 0.08), [0, 0.62, -0.34]], [rbox(0.2, 0.42, 0.9, 0.07), [-1.05, 0.48, 0]], [rbox(0.2, 0.42, 0.9, 0.07), [1.05, 0.48, 0]]],
    sofaLight: [[rbox(0.92, 0.14, 0.62, 0.05), [-0.47, 0.46, 0.07]], [rbox(0.92, 0.14, 0.62, 0.05), [0.47, 0.46, 0.07]]],
    darkMetal: legs4(2.1, 0.7, 0.12, 0.025),
  }),
  armchair: () => ({
    sofa: [[rbox(0.9, 0.3, 0.86, 0.06), [0, 0.27, 0]], [rbox(0.9, 0.52, 0.2, 0.07), [0, 0.62, -0.33]], [rbox(0.16, 0.4, 0.86, 0.06), [-0.37, 0.5, 0]], [rbox(0.16, 0.4, 0.86, 0.06), [0.37, 0.5, 0]]],
    darkMetal: legs4(0.7, 0.66, 0.12, 0.025),
  }),
  coffee_table: () => ({
    wood: [[rbox(1.1, 0.04, 0.6, 0.012), [0, 0.42, 0]]],
    darkMetal: legs4(0.96, 0.46, 0.4, 0.016),
    paper: [[box(0.21, 0.012, 0.28), [-0.2, 0.446, 0.02], [0, 0.4, 0]], [box(0.2, 0.01, 0.27), [0.22, 0.445, -0.04], [0, -0.3, 0]]],
  }),
  plant: () => ({
    pot: [[cyl(0.21, 0.15, 0.4, 16), [0, 0.2, 0]]],
    trunk: [[cyl(0.19, 0.19, 0.02, 14), [0, 0.395, 0]], [cyl(0.016, 0.024, 0.95, 6), [0, 0.86, 0]]],
    ...plantParts(),
  }),
  kiosk: () => ({
    darkMetal: [[rbox(0.8, 1.55, 0.5, 0.04), [0, 0.775, 0]], [box(0.9, 0.06, 0.6), [0, 0.03, 0]]],
    glowCyan: [[box(0.8, 0.03, 0.02), [0, 1.52, 0.25]], [box(0.8, 0.03, 0.02), [0, 0.5, 0.25]]],
  }),
  bio_stand: () => ({
    darkMetal: [[rbox(0.16, 1.06, 0.12, 0.02), [0, 0.53, 0]], [cyl(0.2, 0.22, 0.03, 16), [0, 0.015, 0]], [rbox(0.32, 0.44, 0.09, 0.03), [0, 1.24, 0.02], [-0.3, 0, 0]]],
    glowCyan: [[cyl(0.045, 0.045, 0.012, 20), [0, 1.13, 0.1], [PI / 2 - 0.3, 0, 0]]],
  }),
  printer: () => ({
    whiteBody: [[rbox(0.75, 0.88, 0.62, 0.03), [0, 0.44, 0]], [box(0.5, 0.03, 0.3), [0, 0.6, 0.42]]],
    plastic: [[rbox(0.76, 0.12, 0.64, 0.02), [0, 0.94, 0]], [box(0.6, 0.02, 0.4), [0, 0.3, 0.33]]],
    glowCyan: [[box(0.14, 0.008, 0.08), [0.24, 1.003, 0.2]]],
    paper: [[box(0.3, 0.02, 0.22), [0, 0.622, 0.44]]],
  }),
  rack: () => {
    const led = [];
    const amber = [];
    for (let i = 0; i < 10; i++) (i % 4 === 3 ? amber : led).push([box(0.5, 0.014, 0.01), [0, 0.24 + i * 0.175, 0.456]]);
    const units = [];
    for (let i = 0; i < 10; i++) units.push([box(0.6, 0.12, 0.02), [0, 0.3 + i * 0.175, 0.44]]);
    return { plastic: [[box(0.7, 2.05, 0.9), [0, 1.025, 0]]], darkMetal: units, rackLed: led, rackAmber: amber };
  },
  cafe_counter: () => {
    const cups = [];
    for (let i = 0; i < 6; i++) cups.push([cyl(0.04, 0.032, 0.09, 10), [2.3 + (i % 3) * 0.11, 1.1, -0.05 + Math.floor(i / 3) * 0.11]]);
    return {
      whiteBody: [[box(7.0, 1.0, 0.8), [0, 0.5, 0.04]]],
      wood: [[box(7.02, 0.94, 0.04), [0, 0.5, -0.4]]],
      marble: [[rbox(7.1, 0.05, 0.98, 0.012), [0, 1.03, 0]]],
      glass: [[box(2.2, 0.42, 0.6), [-1.7, 1.27, 0]]],
      darkMetal: [[box(2.24, 0.03, 0.64), [-1.7, 1.49, 0]], [box(2.2, 0.015, 0.56), [-1.7, 1.27, 0]]],
      food1: [[rbox(0.3, 0.07, 0.2, 0.02), [-2.4, 1.1, 0]], [rbox(0.3, 0.07, 0.2, 0.02), [-2.0, 1.1, 0.05]], [sph(0.06, 8, 6), [-1.2, 1.34, 0], [0, 0, 0], [1, 0.7, 1]], [sph(0.06, 8, 6), [-1.0, 1.34, 0.08], [0, 0, 0], [1, 0.7, 1]]],
      food2: [[rbox(0.24, 0.06, 0.18, 0.02), [-1.55, 1.1, 0]], [sph(0.055, 8, 6), [-2.3, 1.33, 0.05]], [sph(0.055, 8, 6), [-2.1, 1.33, -0.05]]],
      food3: [[rbox(0.26, 0.05, 0.2, 0.02), [-1.15, 1.09, 0.03]], [rbox(0.3, 0.06, 0.2, 0.02), [-1.7, 1.33, 0]]],
      plastic: [[rbox(0.36, 0.12, 0.3, 0.02), [1.2, 1.115, 0.1]], [rbox(0.3, 0.22, 0.02, 0.008), [1.2, 1.3, 0.2], [0.35, 0, 0]], [box(0.5, 0.02, 0.34), [2.4, 1.062, 0]]],
      ceramic: cups,
      glowWarm: [[box(7.0, 0.03, 0.02), [0, 0.93, -0.425]]],
    };
  },
  cafe_back: () => {
    const jars = [];
    for (let i = 0; i < 9; i++) jars.push([cyl(0.05, 0.05, 0.16, 10), [-2.6 + i * 0.65, 2.02, 0.14]]);
    const stack = [];
    for (let i = 0; i < 5; i++) stack.push([cyl(0.045, 0.036, 0.1, 10), [-0.2 + (i % 3) * 0.12, 1.02 + Math.floor(i / 3) * 0.1, -0.02]]);
    return {
      whiteBody: [[box(7.0, 0.92, 0.6), [0, 0.46, 0]]],
      marble: [[rbox(7.06, 0.04, 0.64, 0.01), [0, 0.94, 0]]],
      darkMetal: [[rbox(0.62, 0.52, 0.44, 0.03), [-1.6, 1.22, 0]], [rbox(0.24, 0.42, 0.26, 0.02), [-2.3, 1.17, 0]], [box(6.4, 0.04, 0.3), [0, 1.92, 0.13]]],
      metal: [[cyl(0.03, 0.03, 0.12, 8), [-1.75, 1.06, -0.2]], [cyl(0.03, 0.03, 0.12, 8), [-1.45, 1.06, -0.2]], [box(0.5, 0.02, 0.2), [-1.6, 0.975, -0.22]]],
      plastic: [[rbox(0.52, 0.3, 0.38, 0.02), [1.1, 1.11, 0]], [rbox(0.3, 0.36, 0.3, 0.02), [2.4, 1.14, 0]]],
      ceramic: stack,
      food3: jars.filter((_, i) => i % 3 === 0),
      food2: jars.filter((_, i) => i % 3 === 1),
      bottle: jars.filter((_, i) => i % 3 === 2),
      glowWarm: [[box(0.3, 0.02, 0.01), [-1.6, 1.4, -0.225]]],
    };
  },
  fridge: () => {
    const a = [];
    const b = [];
    for (let s = 0; s < 4; s++) for (let i = 0; i < 5; i++) (((s + i) % 2) ? a : b).push([cyl(0.035, 0.035, 0.2, 8), [-0.28 + i * 0.14, 0.42 + s * 0.38, 0.12]]);
    return {
      plastic: [[box(0.9, 1.95, 0.08), [0, 0.975, -0.34]], [box(0.06, 1.95, 0.75), [-0.42, 0.975, 0]], [box(0.06, 1.95, 0.75), [0.42, 0.975, 0]], [box(0.9, 0.25, 0.75), [0, 0.125, 0]], [box(0.9, 0.2, 0.75), [0, 1.85, 0]]],
      whiteBody: [0, 1, 2, 3].map((s) => [box(0.78, 0.02, 0.6), [0, 0.31 + s * 0.38, 0.02]]),
      glass: [[box(0.78, 1.5, 0.02), [0, 1.0, 0.365]]],
      food2: a,
      bottle: b,
      lampGlow: [[box(0.76, 0.03, 0.03), [0, 1.73, 0.3]]],
      glowCyan: [[box(0.8, 0.08, 0.01), [0, 1.86, 0.381]]],
    };
  },
  vending: () => ({ plastic: [[rbox(1.0, 1.9, 0.75, 0.03), [0, 0.95, 0]]], glowPink: [[box(1.0, 0.04, 0.01), [0, 1.86, 0.38]]] }),
  water_cooler: () => ({
    whiteBody: [[rbox(0.36, 1.0, 0.36, 0.03), [0, 0.5, 0]]],
    water: [[cyl(0.15, 0.15, 0.36, 16), [0, 1.2, 0]], [cyl(0.06, 0.15, 0.08, 16), [0, 1.42, 0]]],
    plastic: [[box(0.2, 0.1, 0.04), [0, 0.78, 0.19]], [box(0.22, 0.02, 0.12), [0, 0.6, 0.22]]],
    ceramic: [[cyl(0.035, 0.028, 0.08, 10), [0, 0.65, 0.23]]],
  }),
  round_table: () => ({
    wood: [[cyl(0.5, 0.5, 0.04, 28), [0, 0.74, 0]]],
    darkMetal: [[cyl(0.04, 0.04, 0.7, 10), [0, 0.37, 0]], [cyl(0.28, 0.3, 0.03, 20), [0, 0.015, 0]]],
    ceramic: [[cyl(0.03, 0.03, 0.09, 8), [0.05, 0.805, 0.02]], [cyl(0.02, 0.02, 0.07, 8), [-0.04, 0.795, -0.03]]],
  }),
  pendant: () => ({
    darkMetal: [[cyl(0.006, 0.006, 1.2, 5), [0, 3.6, 0]], [cyl(0.05, 0.24, 0.2, 18), [0, 2.92, 0]]],
    glowWarm: [[sph(0.07, 10, 8), [0, 2.84, 0]]],
  }),
  meeting_table: () => ({
    wood: [[rbox(3.6, 0.05, 1.4, 0.025), [0, 0.74, 0]]],
    darkMetal: [[box(0.1, 0.7, 0.9), [-1.3, 0.36, 0]], [box(0.1, 0.7, 0.9), [1.3, 0.36, 0]], [box(2.6, 0.06, 0.08), [0, 0.2, 0]]],
    plastic: [[cyl(0.12, 0.14, 0.04, 16), [0, 0.785, 0]], [rbox(0.3, 0.015, 0.21, 0.005), [-0.9, 0.775, 0.3], [0, 0.2, 0]], [rbox(0.3, 0.015, 0.21, 0.005), [0.8, 0.775, -0.3], [0, -0.2, 0]]],
  }),
  tv_stand: () => ({
    darkMetal: [[box(0.08, 1.5, 0.06), [0, 0.75, -0.04]], [box(1.0, 0.04, 0.5), [0, 0.02, 0]]],
    plastic: [[rbox(1.5, 0.88, 0.05, 0.015), [0, 1.5, 0]]],
  }),
  // Manager desk: the manager sits on the -z side, visitors on the +z side.
  manager_desk: () => ({
    wood: [[rbox(2.4, 0.05, 0.9, 0.02), [0, 0.74, 0]]],
    woodDark: [[box(2.3, 0.62, 0.04), [0, 0.41, 0.38]], [box(0.05, 0.72, 0.8), [-1.12, 0.36, 0]], [box(0.05, 0.72, 0.8), [1.12, 0.36, 0]]],
    plastic: [...monitorParts(0.5, 0.765, 0.12, PI), [rbox(0.42, 0.02, 0.14, 0.006), [0, 0.775, -0.25]], [rbox(0.06, 0.03, 0.1, 0.012), [-0.36, 0.78, -0.25]]],
    metal: [[box(0.3, 0.07, 0.04), [-0.5, 0.8, 0.3]]],
    ceramic: [[cyl(0.036, 0.03, 0.085, 12), [-0.85, 0.808, -0.1]]],
    paper: [[box(0.21, 0.01, 0.297), [0.9, 0.77, -0.15], [0, 0.2, 0]]],
  }),
  bookshelf: () => {
    const shelves = [0.05, 0.55, 1.05, 1.55, 2.0].map((y) => [box(1.8, 0.04, 0.4), [0, y, 0]]);
    const books = [[], [], []];
    for (let s = 0; s < 3; s++) for (let i = 0; i < 12; i++) books[(i + s) % 3].push([box(0.06 + ((i * 7) % 4) * 0.012, 0.3 + ((i * 5) % 5) * 0.03, 0.26), [-0.76 + i * 0.13, 0.74 + s * 0.5 + ((i * 5) % 5) * 0.015 - 0.02, 0]]);
    return { woodDark: [...shelves, [box(0.04, 2.0, 0.4), [-0.9, 1.0, 0]], [box(0.04, 2.0, 0.4), [0.9, 1.0, 0]], [box(1.8, 2.0, 0.02), [0, 1.0, -0.19]]], food2: books[0], bottle: books[1], food3: books[2] };
  },
  // Restroom sink counter: runs along z. The wall is on the -x side, you stand on the +x side.
  sink_counter: () => {
    const basins = [-0.8, 0.8];
    return {
      whiteBody: [[box(0.8, 0.8, 3.2), [0, 0.4, 0]]],
      marble: [[rbox(0.9, 0.06, 3.2, 0.012), [0, 0.86, 0]]],
      ceramic: basins.map((z) => [cyl(0.23, 0.2, 0.05, 24), [0.02, 0.905, z]]),
      basin: basins.map((z) => [cyl(0.19, 0.19, 0.012, 24), [0.02, 0.928, z]]),
      metal: basins.flatMap((z) => [[cyl(0.016, 0.02, 0.22, 10), [-0.3, 1.0, z]], [box(0.2, 0.03, 0.03), [-0.21, 1.1, z]], [cyl(0.02, 0.02, 0.05, 8), [-0.3, 0.915, z + 0.12]]]),
      mirror: basins.map((z) => [box(0.02, 0.95, 1.15), [-0.42, 1.65, z]]),
      darkMetal: basins.flatMap((z) => [[box(0.03, 1.01, 1.21), [-0.435, 1.65, z]], [rbox(0.08, 0.16, 0.08, 0.02), [-0.4, 1.12, z - 0.45]]]),
      lampGlow: basins.map((z) => [box(0.04, 0.05, 1.0), [-0.4, 2.2, z]]),
    };
  },
  stalls: () => ({
    whiteBody: [[box(0.04, 1.9, 1.5), [-1.8, 1.1, 0]], [box(0.04, 1.9, 1.5), [0, 1.1, 0]], [box(0.04, 1.9, 1.5), [1.8, 1.1, 0]], ...[-1.55, -0.25, 0.25, 1.55].map((x) => [box(0.5, 1.9, 0.04), [x, 1.1, 0.75]])],
    fabricAccent: [[box(0.8, 1.7, 0.04), [-0.9, 1.05, 0.75]], [box(0.8, 1.7, 0.04), [0.9, 1.05, 0.75]]],
    metal: [[box(0.03, 0.12, 0.03), [-0.58, 1.05, 0.79]], [box(0.03, 0.12, 0.03), [1.22, 1.05, 0.79]], [box(3.64, 0.04, 0.04), [0, 2.07, 0.75]]],
  }),
  planter: () => ({
    concrete: [[box(2.6, 0.55, 0.9), [0, 0.275, 0]]],
    leaf: [-0.9, -0.3, 0.4, 1.0].map((x, i) => [sph(0.4, 10, 8), [x, 0.78 + (i % 2) * 0.06, 0], [0, 0, 0], [1, 0.75, 0.95]]),
    leafDark: [-0.6, 0.1, 0.7].map((x) => [sph(0.34, 10, 8), [x, 0.74, 0.12], [0, 0, 0], [1, 0.8, 1]]),
  }),
  bench: () => ({
    wood: [[rbox(1.9, 0.06, 0.5, 0.02), [0, 0.45, 0]], [rbox(1.9, 0.3, 0.05, 0.02), [0, 0.75, -0.24], [-0.15, 0, 0]]],
    darkMetal: [[box(0.06, 0.45, 0.5), [-0.8, 0.22, 0]], [box(0.06, 0.45, 0.5), [0.8, 0.22, 0]]],
  }),
  divider: (len) => ({
    fabricAccent: [[rbox(len, 0.42, 0.04, 0.01), [0, 0.97, 0]]],
    darkMetal: [[box(len, 0.03, 0.05), [0, 1.19, 0]], [box(len, 0.05, 0.06), [0, 0.765, 0]]],
  }),
};

function getPiece(type, arg) {
  const key = arg === undefined ? type : `${type}:${arg}`;
  if (!built[key]) {
    const parts = DEFS[type](arg);
    const out = {};
    Object.keys(parts).forEach((k) => {
      const list = (parts[k] || []).filter(Boolean);
      if (list.length) out[k] = merge(list);
    });
    built[key] = out;
  }
  return built[key];
}

// Draws one furniture piece: one mesh per material.
export function Piece({ type, arg, x = 0, y = 0, z = 0, rot = 0, accent, cast = true }) {
  const M = getMaterials();
  const g = getPiece(type, arg);
  return (
    <group position={[x, y, z]} rotation={[0, rot, 0]}>
      {Object.keys(g).map((k) => (
        <mesh key={k} geometry={g[k]} material={k === 'accent' ? accentMaterial(accent || '#ff3ea5') : M[k]} castShadow={cast && !NO_SHADOW.has(k)} receiveShadow={!NO_SHADOW.has(k)} />
      ))}
    </group>
  );
}

// A glowing ring on the floor (marks your own desk).
export function PulseRing({ x, z, color = '#38bdf8', y = 0.02, r = 0.5 }) {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) ref.current.material.opacity = 0.5 + Math.sin(state.clock.elapsedTime * 3) * 0.3;
  });
  return (
    <mesh ref={ref} rotation={[-PI / 2, 0, 0]} position={[x, y, z]}>
      <ringGeometry args={[r, r + 0.07, 48]} />
      <meshBasicMaterial color={color} transparent opacity={0.7} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Screen({ p, r = [0, 0, 0], w, h, m }) {
  return (
    <mesh position={p} rotation={r} material={m}>
      <planeGeometry args={[w, h]} />
    </mesh>
  );
}

// One desk with a computer and a chair. The player's desk can show a second monitor.
export function Workstation({ ws, index, mine = false, equipment, accent }) {
  const M = getMaterials();
  const seat = seatFor(ws);
  return (
    <group>
      <group position={[ws.x, 0, ws.z]} rotation={[0, ws.s > 0 ? 0 : PI, 0]}>
        <Piece type="desk" arg={index % 3} />
        <Screen p={[0, 1.1, -0.286]} w={0.585} h={0.335} m={M.screens[mine ? 0 : index % 4]} />
        {mine && equipment && equipment.monitor && (
          <group position={[-0.66, 0, -0.24]} rotation={[0, 0.35, 0]}>
            <Piece type="monitor" />
            <Screen p={[0, 1.1, 0.014]} w={0.585} h={0.335} m={M.screens[3]} />
          </group>
        )}
      </group>
      <Piece type="chair" x={seat.x} z={seat.z} rot={seat.rot} />
      {mine && <PulseRing x={seat.x} z={seat.z} color={accent} r={0.62} />}
    </group>
  );
}

const boardCache = {};
function Board({ item }) {
  const M = getMaterials();
  const key = item.label + item.sub;
  if (!boardCache[key]) boardCache[key] = makeTextTexture(item.label, '#f8fafc', '#0f172a', item.sub || '');
  return (
    <group position={[item.x, 1.75, item.z]} rotation={[0, item.rot || 0, 0]}>
      <mesh material={M.darkMetal} position={[0, 0, -0.01]}>
        <boxGeometry args={[item.w + 0.1, item.h + 0.1, 0.03]} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[item.w, item.h]} />
        <meshBasicMaterial map={boardCache[key]} toneMapped={false} />
      </mesh>
    </group>
  );
}

// Chooses the right model for each furniture entry in layout.js.
export default function FurnitureItem({ item, accent }) {
  const M = getMaterials();
  const { type, x, z, rot = 0 } = item;
  switch (type) {
    case 'board':
      return <Board item={item} />;
    case 'art':
      return (
        <group position={[x, 1.9, z]} rotation={[0, rot, 0]}>
          <mesh material={M.plastic} position={[0, 0, -0.01]}>
            <boxGeometry args={[1.3, 0.98, 0.03]} />
          </mesh>
          <Screen p={[0, 0, 0.012]} w={1.2} h={0.88} m={M.art[item.v % 2]} />
        </group>
      );
    case 'menu_board':
      return (
        <group position={[x, 2.9, z]} rotation={[0, rot, 0]}>
          <mesh material={M.darkMetal} position={[0, 0, -0.01]}>
            <boxGeometry args={[4.7, 1.3, 0.04]} />
          </mesh>
          <Screen p={[0, 0, 0.02]} w={4.5} h={1.15} m={M.menu} />
        </group>
      );
    case 'kiosk':
      return (
        <group position={[x, 0, z]} rotation={[0, rot, 0]}>
          <Piece type="kiosk" />
          <Screen p={[0, 1.02, 0.256]} w={0.62} h={0.86} m={M.kioskScreen} />
        </group>
      );
    case 'bio_stand':
      return (
        <group position={[x, 0, z]} rotation={[0, rot, 0]}>
          <Piece type="bio_stand" />
          <Screen p={[0, 1.31, 0.094]} r={[-0.3, 0, 0]} w={0.24} h={0.15} m={M.bioScreen} />
          <PulseRing x={0} z={0.75} color="#38bdf8" r={0.3} />
        </group>
      );
    case 'vending':
      return (
        <group position={[x, 0, z]} rotation={[0, rot, 0]}>
          <Piece type="vending" />
          <Screen p={[0, 0.98, 0.378]} w={0.84} h={1.5} m={M.vendingFront} />
        </group>
      );
    case 'tv_stand':
      return (
        <group position={[x, 0, z]} rotation={[0, rot, 0]}>
          <Piece type="tv_stand" />
          <Screen p={[0, 1.5, 0.027]} w={1.42} h={0.8} m={M.tvScreen} />
        </group>
      );
    case 'reception':
      return (
        <group position={[x, 0, z]} rotation={[0, rot, 0]}>
          <Piece type="reception" accent={accent} />
          <Screen p={[-0.6, 1.36, -0.034]} r={[0, PI, 0]} w={0.585} h={0.335} m={M.screens[0]} />
        </group>
      );
    case 'manager_desk':
      return (
        <group position={[x, 0, z]} rotation={[0, rot, 0]}>
          <Piece type="manager_desk" />
          <Screen p={[0.5, 1.105, 0.106]} r={[0, PI, 0]} w={0.585} h={0.335} m={M.screens[2]} />
        </group>
      );
    default:
      return DEFS[type] ? <Piece type={type} x={x} z={z} rot={rot} accent={accent} /> : null;
  }
}
