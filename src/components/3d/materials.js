// Shared materials and procedural textures (drawn on a canvas, so no image files are needed).
// Created once and reused everywhere.
import * as THREE from 'three';

let cache = null;

function tex(w, h, draw, repeat) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

// Sprinkles light and dark specks to make flat colours look like real surfaces.
function speckle(g, w, h, count, alpha) {
  for (let i = 0; i < count; i++) {
    const v = Math.random() > 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${Math.random() * alpha})`;
    g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}

function fill(g, w, h, color) {
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
}

function grid(g, w, h, cells, color, line = 3) {
  g.strokeStyle = color;
  g.lineWidth = line;
  for (let i = 0; i <= cells; i++) {
    const p = (i / cells) * w;
    g.beginPath();
    g.moveTo(p, 0);
    g.lineTo(p, h);
    g.moveTo(0, p);
    g.lineTo(w, p);
    g.stroke();
  }
}

// Text panel for signs and boards. Shrinks the font if the text is long.
export function makeTextTexture(text, bg, fg, sub = '', w = 768, h = 384) {
  return tex(w, h, (g) => {
    fill(g, w, h, bg);
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    let size = Math.round(h * 0.42);
    g.font = `800 ${size}px Segoe UI, Arial, sans-serif`;
    while (g.measureText(text).width > w * 0.9 && size > 20) {
      size -= 4;
      g.font = `800 ${size}px Segoe UI, Arial, sans-serif`;
    }
    g.fillText(text, w / 2, sub ? h * 0.4 : h / 2);
    if (sub) {
      g.font = `500 ${Math.round(h * 0.13)}px Segoe UI, Arial, sans-serif`;
      g.globalAlpha = 0.85;
      g.fillText(sub, w / 2, h * 0.74);
      g.globalAlpha = 1;
    }
  });
}

function drawDesktop(g, w, h) {
  const grad = g.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#1d4ed8');
  grad.addColorStop(0.5, '#38bdf8');
  grad.addColorStop(1, '#7c3aed');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.fillRect(w * 0.18, h * 0.14, w * 0.5, h * 0.6);
  g.fillStyle = '#1f2937';
  g.fillRect(w * 0.18, h * 0.14, w * 0.5, h * 0.07);
  g.fillStyle = '#94a3b8';
  for (let i = 0; i < 6; i++) g.fillRect(w * 0.21, h * (0.27 + i * 0.07), w * (0.2 + ((i * 37) % 22) / 100), h * 0.025);
  g.fillStyle = 'rgba(20,20,24,0.85)';
  g.fillRect(0, h * 0.9, w, h * 0.1);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i === 0 ? '#60a5fa' : 'rgba(255,255,255,0.85)';
    g.fillRect(w * 0.38 + i * 24, h * 0.925, 16, h * 0.05);
  }
}

function drawCode(g, w, h) {
  fill(g, w, h, '#0f172a');
  fill(g, w * 0.16, h, '#111c33');
  const colors = ['#7dd3fc', '#f472b6', '#a3e635', '#fbbf24', '#cbd5e1'];
  for (let i = 0; i < 17; i++) {
    g.fillStyle = colors[(i * 7) % colors.length];
    g.fillRect(w * 0.2 + ((i * 13) % 4) * 14, 14 + i * 16, 40 + ((i * 53) % 190), 6);
  }
}

function drawSheet(g, w, h) {
  fill(g, w, h, '#f8fafc');
  fill(g, w, h * 0.1, '#15803d');
  g.strokeStyle = '#cbd5e1';
  g.lineWidth = 1;
  for (let x = 0; x < w; x += 64) {
    g.beginPath();
    g.moveTo(x, h * 0.1);
    g.lineTo(x, h);
    g.stroke();
  }
  for (let y = h * 0.1; y < h; y += 20) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
  g.fillStyle = '#334155';
  for (let i = 0; i < 40; i++) g.fillRect(8 + (i % 8) * 64, h * 0.1 + 7 + Math.floor(i / 8) * 40, 30 + ((i * 17) % 20), 6);
}

function drawDash(g, w, h) {
  fill(g, w, h, '#0b1220');
  const bars = ['#22d3ee', '#a78bfa', '#f472b6', '#34d399', '#fbbf24'];
  for (let i = 0; i < 10; i++) {
    g.fillStyle = bars[i % bars.length];
    const bh = 30 + ((i * 47) % 110);
    g.fillRect(30 + i * 24, h * 0.8 - bh, 16, bh);
  }
  g.strokeStyle = '#38bdf8';
  g.lineWidth = 4;
  g.beginPath();
  for (let i = 0; i < 9; i++) g.lineTo(w * 0.58 + i * 22, h * 0.5 - Math.sin(i * 0.9) * 40 - i * 4);
  g.stroke();
  g.fillStyle = '#e2e8f0';
  g.fillRect(24, 20, 160, 10);
}

function drawPanel(lines, title, bg, accent) {
  return (g, w, h) => {
    fill(g, w, h, bg);
    g.fillStyle = accent;
    g.textAlign = 'center';
    g.font = `800 ${Math.round(h * 0.13)}px Segoe UI, Arial, sans-serif`;
    g.fillText(title, w / 2, h * 0.19);
    g.font = `600 ${Math.round(h * 0.075)}px Segoe UI, Arial, sans-serif`;
    g.fillStyle = '#e2e8f0';
    lines.forEach((t, i) => g.fillText(t, w / 2, h * (0.36 + i * 0.12)));
  };
}

function drawMenu(g, w, h) {
  fill(g, w, h, '#1c1410');
  g.fillStyle = '#fbbf24';
  g.font = '800 64px Segoe UI, Arial, sans-serif';
  g.fillText('CAFÉ  ·  TODAY', 40, 84);
  g.font = '600 38px Segoe UI, Arial, sans-serif';
  const items = [['Filter Coffee', '₹40'], ['Masala Chai', '₹20'], ['Orange Juice', '₹55'], ['Samosa Plate', '₹60'], ['Veg Sandwich', '₹90'], ['Lunch Thali', '₹140']];
  items.forEach(([n, p], i) => {
    const col = i < 3 ? 0 : 1;
    const row = i % 3;
    g.fillStyle = '#f5efe6';
    g.fillText(n, 40 + col * 520, 150 + row * 50);
    g.fillStyle = '#fbbf24';
    g.fillText(p, 360 + col * 520, 150 + row * 50);
  });
}

function drawArt(v) {
  return (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h);
    const sets = [['#ff3ea5', '#fb923c', '#fde68a'], ['#0ea5e9', '#6366f1', '#f0abfc']];
    sets[v % 2].forEach((c, i) => grad.addColorStop(i / 2, c));
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(15,23,42,0.85)';
    for (let i = 0; i < 9; i++) g.fillRect(i * (w / 9), h * (0.55 + ((i * 37) % 30) / 100), w / 9 - 3, h);
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath();
    g.arc(w * (v ? 0.3 : 0.7), h * 0.32, h * 0.13, 0, Math.PI * 2);
    g.fill();
  };
}

// Building facade: a grid of windows. "lit" version is used for the night-time glow.
function drawWindows(lit) {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return (g, w, h) => {
    fill(g, w, h, lit ? '#000000' : '#e9e4dc');
    const n = 4;
    const cw = w / n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const on = rand() > 0.55;
        if (lit) g.fillStyle = on ? '#ffd48a' : '#06080c';
        else g.fillStyle = on ? '#5d7ea6' : '#33465f';
        g.fillRect(x * cw + cw * 0.14, y * cw + cw * 0.2, cw * 0.72, cw * 0.56);
      }
    }
  };
}

export function getMaterials() {
  if (cache) return cache;
  const std = (color, roughness = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });
  const basic = (map, extra = {}) => new THREE.MeshBasicMaterial({ map, toneMapped: false, ...extra });
  const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: false });

  const floorTex = tex(512, 512, (g, w, h) => {
    fill(g, w, h, '#d5d9de');
    speckle(g, w, h, 5000, 0.05);
    grid(g, w, h, 2, '#aab1ba', 4);
  }, [20, 15]);
  const carpetTex = tex(256, 256, (g, w, h) => {
    fill(g, w, h, '#3d4b63');
    speckle(g, w, h, 16000, 0.16);
    grid(g, w, h, 2, 'rgba(20,28,44,0.5)', 2);
  }, [7, 3]);
  const woodDraw = (base, dark) => (g, w, h) => {
    fill(g, w, h, base);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(${dark},${0.04 + Math.random() * 0.1})`;
      g.fillRect(0, Math.random() * h, w, 1 + Math.random() * 2);
    }
    g.fillStyle = `rgba(${dark},0.55)`;
    for (let i = 0; i < 4; i++) g.fillRect(0, i * (h / 4), w, 2);
    for (let i = 0; i < 8; i++) g.fillRect(((i * 97) % w), Math.floor(i / 2) * (h / 4), 2, h / 4);
  };
  const woodTex = tex(512, 512, woodDraw('#b98a5c', '70,40,15'));
  const woodFloorTex = tex(512, 512, woodDraw('#a9784a', '60,32,10'), [5, 6]);
  const restTex = tex(256, 256, (g, w, h) => {
    fill(g, w, h, '#eef3f5');
    speckle(g, w, h, 1500, 0.04);
    grid(g, w, h, 4, '#c3cdd5', 3);
  }, [5, 4]);
  const tileWallTex = tex(256, 256, (g, w, h) => {
    fill(g, w, h, '#dfeef2');
    grid(g, w, h, 4, '#b7cbd3', 3);
  }, [8, 7]);
  const serverTex = tex(256, 256, (g, w, h) => {
    fill(g, w, h, '#3b424b');
    speckle(g, w, h, 4000, 0.08);
    grid(g, w, h, 2, '#1e2329', 4);
  }, [6, 9]);
  const ceilTex = tex(256, 256, (g, w, h) => {
    fill(g, w, h, '#f1f0ec');
    speckle(g, w, h, 2500, 0.035);
    grid(g, w, h, 2, '#d2d1cb', 3);
  }, [33, 25]);
  const wallTex = tex(256, 256, (g, w, h) => {
    fill(g, w, h, '#ece7de');
    speckle(g, w, h, 5000, 0.035);
  });
  const fabricTex = tex(128, 128, (g, w, h) => {
    fill(g, w, h, '#ffffff');
    speckle(g, w, h, 5000, 0.14);
  }, [3, 3]);
  const asphaltTex = tex(256, 256, (g, w, h) => {
    fill(g, w, h, '#3a3d43');
    speckle(g, w, h, 14000, 0.12);
  }, [10, 3]);
  const concreteTex = tex(256, 256, (g, w, h) => {
    fill(g, w, h, '#b7b2a8');
    speckle(g, w, h, 9000, 0.07);
    grid(g, w, h, 2, '#9a958b', 3);
  }, [8, 3]);
  const grassTex = tex(256, 256, (g, w, h) => {
    fill(g, w, h, '#4d7c3c');
    speckle(g, w, h, 20000, 0.14);
  }, [70, 70]);
  const blobTex = tex(128, 128, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    r.addColorStop(0, 'rgba(0,0,0,0.5)');
    r.addColorStop(0.6, 'rgba(0,0,0,0.22)');
    r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
  });
  const winTex = tex(256, 256, drawWindows(false));
  const winLitTex = tex(256, 256, drawWindows(true));
  [winTex, winLitTex].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  });
  const mirrorTex = tex(64, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#f4fbff');
    gr.addColorStop(0.5, '#b9d3e2');
    gr.addColorStop(1, '#e8f4fa');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });

  const building = (color) => new THREE.MeshStandardMaterial({ color, map: winTex, emissiveMap: winLitTex, emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.85 });

  cache = {
    wall: std('#ffffff', 0.92, { map: wallTex }),
    roof: std('#cfc8bb', 0.95),
    tileWall: std('#ffffff', 0.35, { map: tileWallTex }),
    floor: std('#ffffff', 0.32, { map: floorTex, envMapIntensity: 1.6 }),
    carpet: std('#ffffff', 1, { map: carpetTex }),
    woodFloor: std('#ffffff', 0.45, { map: woodFloorTex, envMapIntensity: 1.2 }),
    restTile: std('#ffffff', 0.25, { map: restTex, envMapIntensity: 1.5 }),
    serverFloor: std('#ffffff', 0.5, { map: serverTex }),
    rug: std('#7c2d4a', 1, { map: fabricTex }),
    mat: std('#1f2937', 1, { map: fabricTex }),
    ceiling: std('#ffffff', 1, { map: ceilTex }),
    glass: new THREE.MeshStandardMaterial({ color: '#a9dbe6', transparent: true, opacity: 0.3, roughness: 0.04, metalness: 0.55, envMapIntensity: 2.6, depthWrite: false }),
    frosted: new THREE.MeshStandardMaterial({ color: '#f1fbff', transparent: true, opacity: 0.74, roughness: 0.85, depthWrite: false }),
    band: new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, roughness: 0.9, depthWrite: false }),
    frame: std('#262b33', 0.4, { metalness: 0.7 }),
    metal: std('#c3cad3', 0.22, { metalness: 0.9 }),
    darkMetal: std('#2f3640', 0.45, { metalness: 0.6 }),
    wood: std('#ffffff', 0.55, { map: woodTex }),
    woodDark: std('#6b4a30', 0.6, { map: woodTex }),
    feature: std('#2a211c', 0.7, { map: woodTex }),
    whiteBody: std('#eef1f4', 0.45),
    deskTop: std('#f4f1ea', 0.4, { envMapIntensity: 1.2 }),
    plastic: std('#1b1f26', 0.5),
    fabric: std('#30415f', 1, { map: fabricTex }),
    fabricAccent: std('#5b6b86', 1, { map: fabricTex }),
    sofa: std('#0f766e', 1, { map: fabricTex }),
    sofaLight: std('#17a093', 1, { map: fabricTex }),
    leaf: std('#2f8f3e', 0.75),
    leafDark: std('#1f6b2d', 0.8),
    pot: std('#d9d4cb', 0.7),
    trunk: std('#5a3d24', 0.9),
    ceramic: std('#fafafa', 0.25),
    basin: std('#cfe3ea', 0.15, { envMapIntensity: 2 }),
    marble: std('#e9e6e1', 0.2, { envMapIntensity: 1.6 }),
    paper: std('#fbfbf7', 0.9),
    food1: std('#c98a3a', 0.7),
    food2: std('#e2563b', 0.6),
    food3: std('#e9c46a', 0.6),
    bottle: std('#3b82f6', 0.3),
    water: new THREE.MeshStandardMaterial({ color: '#9bd4ff', transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.1, depthWrite: false }),
    mirror: new THREE.MeshStandardMaterial({ map: mirrorTex, roughness: 0.03, metalness: 1, envMapIntensity: 3 }),
    asphalt: std('#ffffff', 0.9, { map: asphaltTex }),
    concrete: std('#ffffff', 0.9, { map: concreteTex }),
    curb: std('#c9c5bc', 0.9),
    grass: std('#ffffff', 1, { map: grassTex }),
    laneLine: new THREE.MeshBasicMaterial({ color: '#e8e4d8' }),
    rubber: std('#15171a', 0.85),
    carGlass: std('#18222e', 0.08, { metalness: 0.8, envMapIntensity: 2.4 }),
    blob: new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.9 }),
    buildings: ['#f7b2c9', '#9fd8f5', '#ffd69a', '#c8b6ff', '#f1efe9', '#8fe3c7'].map(building),
    screens: [basic(tex(512, 300, drawDesktop)), basic(tex(512, 300, drawCode)), basic(tex(512, 300, drawSheet)), basic(tex(512, 300, drawDash))],
    kioskScreen: basic(tex(256, 340, drawPanel(['Skills', 'Equipment', 'Certifications', 'Press E'], 'IT STORE', '#0b1120', '#22d3ee'))),
    bioScreen: basic(tex(256, 160, drawPanel(['Place finger', 'to clock in / out'], 'ATTENDANCE', '#06141f', '#38bdf8'))),
    vendingFront: basic(tex(256, 440, (g, w, h) => {
      fill(g, w, h, '#0f172a');
      const cols = ['#f97316', '#22c55e', '#38bdf8', '#f43f5e', '#eab308'];
      for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
        g.fillStyle = cols[(r + c) % cols.length];
        g.fillRect(22 + c * 56, 24 + r * 64, 36, 46);
      }
      g.fillStyle = '#e2e8f0';
      g.fillRect(22, 356, 212, 60);
    })),
    menu: basic(tex(1100, 300, drawMenu)),
    tvScreen: basic(tex(512, 288, drawDash)),
    art: [basic(tex(256, 192, drawArt(0))), basic(tex(256, 192, drawArt(1)))],
    lightPanel: glow(2.4, 2.25, 2.0),
    glowWarm: glow(2.6, 1.7, 0.8),
    glowCyan: glow(0.5, 1.9, 2.6),
    glowPink: glow(2.8, 0.5, 1.6),
    glowYellow: glow(2.6, 2.2, 0.6),
    headlight: glow(2.6, 2.5, 2.2),
    taillight: glow(2.4, 0.2, 0.2),
    rackLed: glow(0.3, 2.2, 0.7),
    rackAmber: glow(2.4, 1.5, 0.2),
    lampGlow: new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.95, 0.85), toneMapped: false }),
  };
  return cache;
}

// A glowing material in a company's accent colour (cached per colour).
const accentCache = {};
export function accentMaterial(color) {
  if (!accentCache[color]) {
    const c = new THREE.Color(color).multiplyScalar(2.2);
    accentCache[color] = new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  }
  return accentCache[color];
}
