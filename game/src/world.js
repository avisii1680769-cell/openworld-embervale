// World generation: seeded props (trees, houses, cacti, pillars), the
// pre-rendered terrain painting, and collision queries. Everything is
// deterministic from one seed so every visit sees the same valley.
import { WORLD, PALETTE, REGIONS, LAKE, ROADS, LANDMARKS } from './config.js';

export function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const rng = makeRng(20261226);
const rand = (lo, hi) => lo + rng() * (hi - lo);
const pick = (list) => list[Math.floor(rng() * list.length)];

export function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function insideLake(x, y, pad = 0) {
  const dx = (x - LAKE.x) / (LAKE.rx + pad);
  const dy = (y - LAKE.y) / (LAKE.ry + pad);
  return dx * dx + dy * dy < 1;
}

function nearRoad(x, y, clearance) {
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i += 1) {
      const [ax, ay] = road[i];
      const [bx, by] = road[i + 1];
      const vx = bx - ax;
      const vy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
      if (distance(x, y, ax + vx * t, ay + vy * t) < clearance) return true;
    }
  }
  return false;
}

function regionAt(x, y) {
  let best = null;
  let bestScore = Infinity;
  for (const region of REGIONS) {
    const score = distance(x, y, region.x, region.y) / region.radius;
    if (score < bestScore) {
      bestScore = score;
      best = region;
    }
  }
  return best.id;
}

// ---- props ---------------------------------------------------------------
// Each prop: {kind, x, y, scale, variant, solid} — solid is a collision
// radius (0 = walk-through decoration).
export const props = [];
export const solids = [];

function addProp(kind, x, y, scale, solid, variant = 0) {
  props.push({ kind, x, y, scale, solid, variant });
  if (solid > 0) solids.push({ x, y, r: solid });
}

function scatter(count, placer) {
  for (let i = 0; i < count; i += 1) placer();
}

// Town houses ring the plaza in two loose streets.
const houseSpots = [
  [760, 2500], [880, 2440], [1180, 2440], [1320, 2520], [720, 2720],
  [1360, 2720], [820, 2920], [1040, 2960], [1260, 2920], [640, 2560],
  [1460, 2620], [940, 2320], [1240, 2320],
];
houseSpots.forEach(([x, y], i) => {
  addProp('house', x, y, rand(0.9, 1.25), 62, i % 3);
});

// Market stalls and lamps around the plaza.
scatter(7, () => {
  const angle = rng() * Math.PI * 2;
  addProp('stall', 1050 + Math.cos(angle) * rand(150, 210),
    2680 + Math.sin(angle) * rand(130, 180), rand(0.85, 1.05), 30, Math.floor(rand(0, 4)));
});
for (const road of ROADS) {
  for (let i = 0; i < road.length - 1; i += 1) {
    const [ax, ay] = road[i];
    const [bx, by] = road[i + 1];
    const steps = Math.floor(distance(ax, ay, bx, by) / 340);
    for (let s = 1; s < steps; s += 1) {
      const t = s / steps;
      addProp('lamp', ax + (bx - ax) * t + 46, ay + (by - ay) * t - 30, 1, 10);
    }
  }
}

// Forest: dense canopy in Verdantwood, thinning across the meadows.
scatter(430, () => {
  const x = rand(120, WORLD.width - 120);
  const y = rand(120, WORLD.height - 120);
  const region = regionAt(x, y);
  const density = { forest: 0.96, town: 0.2, lake: 0.4, ruins: 0.3, peak: 0.34, desert: 0.03 }[region];
  if (rng() > density || insideLake(x, y, 30) || nearRoad(x, y, 74)) return;
  if (distance(x, y, 1050, 2680) < 330) return;
  const kind = region === 'peak' || region === 'forest' && rng() < 0.45 ? 'pine' : 'tree';
  addProp(kind, x, y, rand(0.8, 1.5), 16, Math.floor(rand(0, 4)));
});

// Desert cacti and bones; peak rocks; ruins pillars; lake reeds.
scatter(90, () => {
  const x = rand(3400, 5050);
  const y = rand(2050, 3600);
  if (nearRoad(x, y, 70)) return;
  addProp(rng() < 0.78 ? 'cactus' : 'bones', x, y, rand(0.8, 1.4), 14);
});
scatter(120, () => {
  const x = rand(3550, 5100);
  const y = rand(120, 1450);
  if (nearRoad(x, y, 66)) return;
  addProp('rock', x, y, rand(0.7, 1.9), 26, Math.floor(rand(0, 3)));
});
scatter(46, () => {
  const angle = rng() * Math.PI * 2;
  const r = rand(90, 430);
  const x = 1980 + Math.cos(angle) * r;
  const y = 520 + Math.sin(angle) * r * 0.72;
  if (nearRoad(x, y, 60)) return;
  addProp(rng() < 0.6 ? 'pillar' : 'rubble', x, y, rand(0.7, 1.3), 20);
});
scatter(150, () => {
  const angle = rng() * Math.PI * 2;
  const x = LAKE.x + Math.cos(angle) * (LAKE.rx + rand(-16, 42));
  const y = LAKE.y + Math.sin(angle) * (LAKE.ry + rand(-12, 34));
  addProp('reeds', x, y, rand(0.8, 1.3), 0);
});
scatter(260, () => {
  const x = rand(100, WORLD.width - 100);
  const y = rand(100, WORLD.height - 100);
  if (insideLake(x, y, 10)) return;
  const region = regionAt(x, y);
  if (region === 'desert' || region === 'peak') return;
  addProp(rng() < 0.55 ? 'flowers' : 'grassTuft', x, y, rand(0.7, 1.2), 0, Math.floor(rand(0, 4)));
});

// Landmark structures are props too, drawn by kind in render.js.
for (const mark of LANDMARKS) {
  const solidByKind = {
    windmill: 54, lighthouse: 48, hut: 52, observatory: 66,
    bell: 30, ruin: 40, statue: 58, plaza: 0, falls: 0, bridge: 0,
  };
  addProp(mark.kind, mark.x, mark.y, 1, solidByKind[mark.kind] ?? 30);
}

props.sort((a, b) => a.y - b.y);

export function collide(x, y, radius) {
  if (x < 60 || y < 60 || x > WORLD.width - 60 || y > WORLD.height - 60) return true;
  if (insideLake(x, y, -26)) return true;
  for (const solid of solids) {
    const rr = solid.r + radius;
    const dx = x - solid.x;
    if (dx > rr || dx < -rr) continue;
    const dy = y - solid.y;
    if (dx * dx + dy * dy < rr * rr) return true;
  }
  return false;
}

export function currentRegion(x, y) {
  if (insideLake(x, y, 90)) return REGIONS.find((r) => r.id === 'lake');
  let best = null;
  let bestScore = Infinity;
  for (const region of REGIONS) {
    const score = distance(x, y, region.x, region.y) / region.radius;
    if (score < bestScore) {
      bestScore = score;
      best = region;
    }
  }
  return best;
}

// ---- terrain painting ----------------------------------------------------
// Painted once at half scale; the minimap and world map reuse the same
// painting so the map always matches the world.
export const TERRAIN_SCALE = 0.5;
let terrainCanvas = null;

function blob(ctx, x, y, rx, ry, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintTerrain() {
  if (terrainCanvas) return terrainCanvas;
  const s = TERRAIN_SCALE;
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width * s;
  canvas.height = WORLD.height * s;
  const ctx = canvas.getContext('2d');
  ctx.scale(s, s);
  const paintRng = makeRng(777);
  const prand = (lo, hi) => lo + paintRng() * (hi - lo);

  const base = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height);
  base.addColorStop(0, PALETTE.meadow);
  base.addColorStop(0.45, PALETTE.grass);
  base.addColorStop(1, PALETTE.grassDark);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Region tints: forest floor, desert sand, snowfield, ash plain.
  blob(ctx, 880, 1080, 900, 820, PALETTE.forestFloor, 0.55);
  blob(ctx, 4180, 2720, 1150, 980, PALETTE.desert, 0.95);
  blob(ctx, 4500, 3200, 800, 620, PALETTE.dune, 0.5);
  blob(ctx, 4320, 700, 980, 760, PALETTE.snow, 0.92);
  blob(ctx, 3950, 1050, 620, 460, '#dfe9ee', 0.7);
  blob(ctx, 1980, 520, 760, 540, PALETTE.ash, 0.62);
  blob(ctx, 1050, 2680, 700, 600, '#8ab863', 0.6);

  // Farmland patches south of town.
  const fieldColors = ['#a9c46a', '#d9c26a', '#8fb45e', '#c4a95e'];
  for (let i = 0; i < 14; i += 1) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = fieldColors[i % fieldColors.length];
    const fx = 420 + (i % 5) * 300 + prand(-40, 40);
    const fy = 3180 + Math.floor(i / 5) * 190;
    ctx.fillRect(fx, fy, 260, 150);
    ctx.strokeStyle = 'rgba(90,70,40,0.35)';
    for (let row = 12; row < 150; row += 18) {
      ctx.beginPath();
      ctx.moveTo(fx, fy + row);
      ctx.lineTo(fx + 260, fy + row);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ground speckle everywhere for texture at walking scale.
  for (let i = 0; i < 5200; i += 1) {
    const x = prand(0, WORLD.width);
    const y = prand(0, WORLD.height);
    ctx.fillStyle = paintRng() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,240,0.07)';
    ctx.beginPath();
    ctx.ellipse(x, y, prand(6, 26), prand(4, 12), prand(0, 3), 0, Math.PI * 2);
    ctx.fill();
  }

  // Dune ridges in the desert.
  ctx.strokeStyle = 'rgba(160,120,60,0.4)';
  ctx.lineWidth = 7;
  for (let i = 0; i < 26; i += 1) {
    const x = prand(3450, 5000);
    const y = prand(2150, 3550);
    ctx.beginPath();
    ctx.arc(x, y, prand(70, 190), prand(0.2, 1.2), prand(1.8, 2.8));
    ctx.stroke();
  }

  // Mirror Lake with a sandy shore ring, plus the river running south.
  blob(ctx, LAKE.x, LAKE.y, LAKE.rx + 54, LAKE.ry + 44, PALETTE.shore, 1);
  const water = ctx.createRadialGradient(LAKE.x - 200, LAKE.y - 140, 120, LAKE.x, LAKE.y, LAKE.rx);
  water.addColorStop(0, '#6db3cf');
  water.addColorStop(0.55, PALETTE.water);
  water.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.waterDeep;
  ctx.lineWidth = 92;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2920, 1880);
  ctx.bezierCurveTo(3050, 2280, 2880, 2750, 2980, 3300);
  ctx.lineTo(3020, 3820);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.water;
  ctx.lineWidth = 64;
  ctx.beginPath();
  ctx.moveTo(2920, 1880);
  ctx.bezierCurveTo(3050, 2280, 2880, 2750, 2980, 3300);
  ctx.lineTo(3020, 3820);
  ctx.stroke();

  // Roads: dark edge, pale surface, centre dashes worn by cart wheels.
  for (const pass of [
    { width: 74, color: PALETTE.roadEdge },
    { width: 60, color: PALETTE.road },
  ]) {
    ctx.strokeStyle = pass.color;
    ctx.lineWidth = pass.width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(120,95,55,0.5)';
  ctx.lineWidth = 5;
  ctx.setLineDash([26, 34]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Festival plaza: stone circle with a compass rose.
  ctx.fillStyle = PALETTE.plaza;
  ctx.beginPath();
  ctx.ellipse(1050, 2680, 215, 175, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,85,50,0.55)';
  ctx.lineWidth = 6;
  for (const r of [70, 130, 190]) {
    ctx.beginPath();
    ctx.ellipse(1050, 2680, r, r * 0.81, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Mountain silhouettes painted into the snowfield (props add the relief).
  for (let i = 0; i < 34; i += 1) {
    const x = prand(3600, 5120);
    const y = prand(90, 1250);
    if (nearRoad(x, y, 90)) continue;
    const w = prand(120, 260);
    const h = w * prand(0.75, 1.05);
    ctx.fillStyle = '#a7b2ba';
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x, y - h);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.17, y - h * 0.66);
    ctx.lineTo(x, y - h);
    ctx.lineTo(x + w * 0.17, y - h * 0.66);
    ctx.lineTo(x + w * 0.05, y - h * 0.55);
    ctx.lineTo(x - w * 0.06, y - h * 0.6);
    ctx.closePath();
    ctx.fill();
  }

  terrainCanvas = canvas;
  return canvas;
}
