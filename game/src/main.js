// Embervale — The Crown Road. Game state, the quest chain, combat, the
// day/night cycle, weather, camera and the main loop. Rendering lives in
// render.js and hud.js; the valley itself is generated in world.js.
import {
  WORLD, VIEW, PALETTE, PLAYER_START, NPC_HOME, QUEST_TARGETS,
  BEACONS, HERB_SPOTS, CRYSTAL_SPOTS, DAY_LENGTH_SECONDS, LANDMARKS,
} from './config.js';
import { props, paintTerrain, collide, currentRegion, distance, insideLake } from './world.js';
import {
  drawProp, drawCharacter, drawHorse, drawEnemy, drawCollectible,
  drawBeacon, drawQuestMarker,
} from './render.js';
import {
  drawVitals, drawCompass, drawMinimap, drawQuestTracker, drawInventory,
  drawPrompt, drawDialogue, drawRegionBanner, drawWorldMap,
} from './hud.js';
import { attachInput, moveVector, keys, consumePress, mouse, endFrame } from './input.js';
import { QUESTS, NPC_LINES, REGION_LORE } from './quests.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('view');
const ctx = canvas.getContext('2d');
const titleCard = document.getElementById('title-card');
const toastEl = document.getElementById('toast');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const terrain = paintTerrain();
const audio = createAudio();

const state = {
  started: false,
  time: 0,
  timeOfDay: 0.36,
  night: 0,
  heading: -Math.PI / 2,
  camera: { x: PLAYER_START.x, y: PLAYER_START.y, zoom: 1 },
  player: {
    x: PLAYER_START.x, y: PLAYER_START.y, speed: 0, facing: 1, phase: 0,
    hp: 100, maxHp: 100, stamina: 100, coins: 25, xp: 0, level: 1,
    color: '#3e6d4e', hair: '#7a3b1e', hurtCooldown: 0, swing: 0,
  },
  horse: { x: PLAYER_START.x + 130, y: PLAYER_START.y + 30, speed: 0, facing: 1, name: 'Bramble' },
  mounted: false,
  npcs: NPC_HOME.map((npc, i) => ({
    ...npc, homeX: npc.x, homeY: npc.y, speed: 0, facing: i % 2 ? -1 : 1,
    phase: i * 1.7, wanderT: i * 2.3, tx: npc.x, ty: npc.y,
  })),
  enemies: [],
  herbs: HERB_SPOTS.map((spot) => ({ ...spot, kind: 'herb', taken: false })),
  crystals: CRYSTAL_SPOTS.map((spot) => ({ ...spot, kind: 'crystal', taken: false })),
  beacons: BEACONS.map((beacon) => ({ ...beacon, lit: false })),
  inventory: { letter: true, herbs: 0, crystals: 0 },
  questIndex: 0,
  questTotal: QUESTS.length,
  quest: QUESTS[0],
  questTarget: null,
  questProgress: '',
  waypoint: null,
  dialogue: null,
  banner: null,
  region: null,
  mapOpen: false,
  particles: [],
  rain: 0,
  weatherT: 40,
  toastT: 0,
  finished: false,
};

const ENEMY_SPAWNS = [
  ['wolf', 620, 760], ['wolf', 1240, 900], ['wolf', 760, 1640],
  ['wolf', 3720, 2380], ['wolf', 3980, 3120], ['wolf', 3520, 900],
  ['slime', 1720, 620], ['slime', 2260, 600], ['slime', 1980, 800],
  ['slime', 1560, 2820], ['slime', 3220, 2620], ['wolf', 4620, 1180],
];
for (const [kind, x, y] of ENEMY_SPAWNS) {
  state.enemies.push({
    kind, x, y, homeX: x, homeY: y, speed: 0, facing: 1,
    hp: kind === 'wolf' ? 46 : 34, maxHp: kind === 'wolf' ? 46 : 34,
    phase: x * 0.01, attackCooldown: 0, respawnT: 0, wanderT: 0, tx: x, ty: y,
  });
}

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  state.toastT = 3.2;
}

function burst(x, y, color, count = 16, spread = 130) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * spread;
    state.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40,
      life: 0.7 + Math.random() * 0.7, age: 0, color, size: 2.5 + Math.random() * 4,
    });
  }
}

function say(speaker, lines) {
  state.dialogue = { speaker, lines: Array.isArray(lines) ? lines : [lines], index: 0, line: '' };
  state.dialogue.line = state.dialogue.lines[0];
}

function currentTarget() {
  const quest = state.quest;
  if (!quest) return null;
  if (quest.id === 'herbs') {
    const next = state.herbs.find((herb) => !herb.taken);
    if (next) return { x: next.x, y: next.y, label: 'Moonherb' };
    return { x: 800, y: 1340, label: 'Sister Yew' };
  }
  if (quest.id === 'beacons') {
    const next = state.beacons.find((beacon) => !beacon.lit);
    if (next) return { x: next.x, y: next.y, label: next.name };
  }
  if (quest.id === 'crystals') {
    const next = state.crystals.find((crystal) => !crystal.taken);
    if (next) return { x: next.x, y: next.y, label: 'Sun crystal' };
  }
  return QUEST_TARGETS[quest.id] ?? null;
}

function refreshQuest() {
  state.quest = QUESTS[state.questIndex] ?? null;
  state.questTarget = currentTarget();
  const id = state.quest?.id;
  if (id === 'herbs') state.questProgress = `Moonherbs ${state.inventory.herbs}/5`;
  else if (id === 'beacons') state.questProgress = `Beacons lit ${state.beacons.filter((b) => b.lit).length}/3`;
  else if (id === 'crystals') state.questProgress = `Crystals ${state.inventory.crystals}/4`;
  else state.questProgress = '';
}

function completeQuest(speaker) {
  const quest = state.quest;
  if (!quest) return;
  state.player.coins += quest.reward;
  state.player.xp += quest.xp;
  const newLevel = 1 + Math.floor(state.player.xp / 120);
  if (newLevel > state.player.level) {
    state.player.level = newLevel;
    state.player.maxHp += 12;
    state.player.hp = state.player.maxHp;
    toast(`Level ${newLevel}! The valley feels smaller already.`);
  }
  burst(state.player.x, state.player.y - 50, PALETTE.gold, 30, 170);
  audio.blip('quest');
  if (quest.done) say(speaker ?? quest.giver, quest.done);
  state.questIndex += 1;
  if (state.questIndex >= QUESTS.length) {
    state.finished = true;
    toast('The festival crown is lit. Embervale is yours, Wren.');
    burst(1050, 2560, '#e86a92', 60, 260);
    burst(1050, 2560, PALETTE.gold, 60, 220);
  }
  refreshQuest();
  saveGame();
}

function saveGame() {
  if (shotMode) return;
  try {
    localStorage.setItem('embervale-save-v1', JSON.stringify({
      questIndex: state.questIndex,
      coins: state.player.coins,
      xp: state.player.xp,
      level: state.player.level,
      herbs: state.herbs.map((h) => h.taken),
      crystals: state.crystals.map((c) => c.taken),
      beacons: state.beacons.map((b) => b.lit),
      inventory: state.inventory,
    }));
  } catch { /* private mode: play on without saving */ }
}

function loadGame() {
  if (shotMode) return;
  try {
    const raw = localStorage.getItem('embervale-save-v1');
    if (!raw) return;
    const save = JSON.parse(raw);
    state.questIndex = Math.min(save.questIndex ?? 0, QUESTS.length);
    state.player.coins = save.coins ?? 25;
    state.player.xp = save.xp ?? 0;
    state.player.level = save.level ?? 1;
    save.herbs?.forEach((taken, i) => { if (state.herbs[i]) state.herbs[i].taken = taken; });
    save.crystals?.forEach((taken, i) => { if (state.crystals[i]) state.crystals[i].taken = taken; });
    save.beacons?.forEach((lit, i) => { if (state.beacons[i]) state.beacons[i].lit = lit; });
    Object.assign(state.inventory, save.inventory ?? {});
  } catch { /* corrupted save: start fresh */ }
}

function nearestInteractable() {
  const p = state.player;
  for (const npc of state.npcs) {
    if (distance(p.x, p.y, npc.x, npc.y) < 96) {
      return { kind: 'npc', npc, label: `E — Talk to ${npc.name}` };
    }
  }
  if (state.quest?.id === 'beacons') {
    for (const beacon of state.beacons) {
      if (!beacon.lit && distance(p.x, p.y, beacon.x, beacon.y) < 104) {
        return { kind: 'beacon', beacon, label: `E — Light the ${beacon.name}` };
      }
    }
  }
  if (state.quest?.id === 'bell' && distance(p.x, p.y, 4450, 640) < 118) {
    return { kind: 'bell', label: 'E — Ring the Summit Bell' };
  }
  if (!state.mounted && distance(p.x, p.y, state.horse.x, state.horse.y) < 104) {
    return { kind: 'horse', label: 'F — Ride Bramble' };
  }
  return null;
}

function interact(target) {
  const quest = state.quest;
  if (target.kind === 'beacon') {
    target.beacon.lit = true;
    burst(target.beacon.x, target.beacon.y - 70, '#f28c3c', 26, 120);
    audio.blip('fire');
    toast(`${target.beacon.name} lit (${state.beacons.filter((b) => b.lit).length}/3)`);
    if (state.beacons.every((b) => b.lit)) completeQuest('Keeper Bram');
    else refreshQuest();
    saveGame();
    return;
  }
  if (target.kind === 'bell') {
    audio.blip('bell');
    burst(4450, 540, PALETTE.gold, 40, 190);
    completeQuest('The Summit Bell');
    return;
  }
  if (target.kind !== 'npc') return;
  const npc = target.npc;
  audio.blip('talk');
  if (quest?.id === 'letter' && npc.id === 'keeper') {
    state.inventory.letter = false;
    completeQuest(npc.name);
  } else if (quest?.id === 'herbs' && npc.id === 'alchemist' && state.inventory.herbs >= 5) {
    completeQuest(npc.name);
  } else if (quest?.id === 'chart' && npc.id === 'astronomer') {
    completeQuest(npc.name);
  } else if (quest?.id === 'crown' && npc.id === 'mayor') {
    completeQuest(npc.name);
  } else if (quest && npc.name === quest.giver) {
    say(npc.name, quest.dialogue);
  } else {
    const lines = NPC_LINES[npc.role] ?? NPC_LINES.bard;
    say(npc.name, lines[Math.floor(Math.random() * lines.length)]);
  }
}

function swingSword() {
  const p = state.player;
  if (p.swing > 0.12) return;
  p.swing = 0.34;
  audio.blip('swing');
  for (const enemy of state.enemies) {
    if (enemy.respawnT > 0) continue;
    const d = distance(p.x, p.y, enemy.x, enemy.y);
    const toward = Math.atan2(enemy.y - p.y, enemy.x - p.x);
    let diff = toward - state.heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (d < 118 && Math.abs(diff) < 1.25) {
      enemy.hp -= 24;
      enemy.x += Math.cos(toward) * 34;
      enemy.y += Math.sin(toward) * 34;
      burst(enemy.x, enemy.y - 30, '#e86a5a', 10, 110);
      audio.blip('hit');
      if (enemy.hp <= 0) {
        enemy.respawnT = 26;
        state.player.coins += enemy.kind === 'wolf' ? 9 : 6;
        state.player.xp += 14;
        burst(enemy.x, enemy.y - 26, '#b8e6a0', 24, 150);
        toast(enemy.kind === 'wolf' ? 'Wolf driven off (+9 coins)' : 'Slime popped (+6 coins)');
      }
    }
  }
}

function updatePlayer(dt) {
  const p = state.player;
  const move = moveVector();
  const sprinting = (keys.has('ShiftLeft') || keys.has('ShiftRight')) && p.stamina > 1;
  const baseSpeed = state.mounted ? 430 : sprinting ? 335 : 228;
  const moving = move.x !== 0 || move.y !== 0;
  p.speed = moving ? baseSpeed : 0;
  if (moving) {
    state.heading = Math.atan2(move.y, move.x);
    if (move.x !== 0) p.facing = move.x > 0 ? 1 : -1;
    const nx = p.x + move.x * baseSpeed * dt;
    const ny = p.y + move.y * baseSpeed * dt;
    if (!collide(nx, p.y, 20)) p.x = nx;
    if (!collide(p.x, ny, 20)) p.y = ny;
    if (sprinting && !state.mounted) p.stamina = Math.max(0, p.stamina - 26 * dt);
    if (state.mounted && Math.random() < dt * 14) {
      state.particles.push({
        x: p.x - move.x * 40, y: p.y + 8, vx: -move.x * 40, vy: -26,
        life: 0.55, age: 0, color: 'rgba(210,190,150,0.8)', size: 5,
      });
    }
  }
  if (!sprinting) p.stamina = Math.min(100, p.stamina + 17 * dt);
  p.hurtCooldown = Math.max(0, p.hurtCooldown - dt);
  p.swing = Math.max(0, p.swing - dt);
  p.hp = Math.min(p.maxHp, p.hp + dt * 1.1);

  // The horse trots after Wren on foot and carries her when mounted.
  const horse = state.horse;
  if (state.mounted) {
    horse.x = p.x;
    horse.y = p.y + 16;
    horse.speed = p.speed;
    horse.facing = p.facing;
  } else {
    const d = distance(horse.x, horse.y, p.x, p.y);
    if (d > 150) {
      const angle = Math.atan2(p.y - horse.y, p.x - horse.x);
      const speed = Math.min(400, d * 1.7);
      const nx = horse.x + Math.cos(angle) * speed * dt;
      const ny = horse.y + Math.sin(angle) * speed * dt;
      if (!collide(nx, ny, 24)) {
        horse.x = nx;
        horse.y = ny;
      }
      horse.speed = speed;
      horse.facing = Math.cos(angle) >= 0 ? 1 : -1;
    } else {
      horse.speed = 0;
    }
  }

  // Collectibles.
  for (const herb of state.herbs) {
    if (!herb.taken && distance(p.x, p.y, herb.x, herb.y) < 52) {
      herb.taken = true;
      state.inventory.herbs += 1;
      burst(herb.x, herb.y - 30, '#c9b8ff', 18, 110);
      audio.blip('pickup');
      toast(`Moonherb gathered (${state.inventory.herbs}/5)`);
      refreshQuest();
      saveGame();
    }
  }
  for (const crystal of state.crystals) {
    if (!crystal.taken && distance(p.x, p.y, crystal.x, crystal.y) < 56) {
      crystal.taken = true;
      state.inventory.crystals += 1;
      burst(crystal.x, crystal.y - 34, PALETTE.gold, 22, 130);
      audio.blip('pickup');
      toast(`Sun crystal recovered (${state.inventory.crystals}/4)`);
      if (state.quest?.id === 'crystals' && state.inventory.crystals >= 4) {
        completeQuest('Sister Yew');
      } else {
        refreshQuest();
      }
      saveGame();
    }
  }
  if (state.waypoint && distance(p.x, p.y, state.waypoint.x, state.waypoint.y) < 60) {
    state.waypoint = null;
    toast('Waypoint reached');
  }
}

function updateNpcs(dt) {
  for (const npc of state.npcs) {
    npc.wanderT -= dt;
    const d = distance(npc.x, npc.y, npc.tx, npc.ty);
    if (npc.wanderT <= 0 || d < 12) {
      npc.wanderT = 3 + Math.random() * 5;
      npc.tx = npc.homeX + (Math.random() - 0.5) * 190;
      npc.ty = npc.homeY + (Math.random() - 0.5) * 130;
    }
    if (d > 14 && distance(npc.x, npc.y, state.player.x, state.player.y) > 110) {
      const angle = Math.atan2(npc.ty - npc.y, npc.tx - npc.x);
      npc.x += Math.cos(angle) * 52 * dt;
      npc.y += Math.sin(angle) * 52 * dt;
      npc.speed = 52;
      npc.facing = Math.cos(angle) >= 0 ? 1 : -1;
    } else {
      npc.speed = 0;
      npc.facing = state.player.x >= npc.x ? 1 : -1;
    }
  }
}

function updateEnemies(dt) {
  const p = state.player;
  for (const enemy of state.enemies) {
    if (enemy.respawnT > 0) {
      enemy.respawnT -= dt;
      if (enemy.respawnT <= 0) {
        enemy.hp = enemy.maxHp;
        enemy.x = enemy.homeX;
        enemy.y = enemy.homeY;
      }
      continue;
    }
    const d = distance(enemy.x, enemy.y, p.x, p.y);
    enemy.attackCooldown = Math.max(0, enemy.attackCooldown - dt);
    let tx = enemy.homeX;
    let ty = enemy.homeY;
    let speed = 46;
    if (d < 330) {
      tx = p.x;
      ty = p.y;
      speed = enemy.kind === 'wolf' ? 172 : 104;
    } else {
      enemy.wanderT -= dt;
      if (enemy.wanderT <= 0) {
        enemy.wanderT = 2.5 + Math.random() * 4;
        enemy.tx = enemy.homeX + (Math.random() - 0.5) * 320;
        enemy.ty = enemy.homeY + (Math.random() - 0.5) * 240;
      }
      tx = enemy.tx;
      ty = enemy.ty;
    }
    const angle = Math.atan2(ty - enemy.y, tx - enemy.x);
    if (distance(enemy.x, enemy.y, tx, ty) > 26) {
      const nx = enemy.x + Math.cos(angle) * speed * dt;
      const ny = enemy.y + Math.sin(angle) * speed * dt;
      if (!insideLake(nx, ny, -10)) {
        enemy.x = nx;
        enemy.y = ny;
      }
      enemy.speed = speed;
      enemy.facing = Math.cos(angle) >= 0 ? 1 : -1;
    } else {
      enemy.speed = 0;
    }
    if (d < 62 && enemy.attackCooldown <= 0 && p.hurtCooldown <= 0) {
      enemy.attackCooldown = 1.05;
      p.hurtCooldown = 0.55;
      p.hp -= enemy.kind === 'wolf' ? 11 : 7;
      burst(p.x, p.y - 44, '#e86a5a', 12, 120);
      audio.blip('hurt');
      if (p.hp <= 0) {
        p.hp = p.maxHp;
        p.x = PLAYER_START.x;
        p.y = PLAYER_START.y;
        state.mounted = false;
        toast('You wake at the Festival Plaza, patched up by Mayor Odessa.');
      }
    }
  }
}

function updateWorld(dt) {
  state.timeOfDay = (state.timeOfDay + dt / DAY_LENGTH_SECONDS) % 1;
  const sun = Math.sin((state.timeOfDay - 0.25) * Math.PI * 2);
  state.night = Math.max(0, Math.min(1, (0.22 - sun) * 2.4));
  audio.setMood(state.night);

  state.weatherT -= dt;
  if (state.weatherT <= 0) {
    state.weatherT = 34 + Math.random() * 46;
    state.rain = state.rain > 0 ? 0 : (Math.random() < 0.42 ? 1 : 0);
    if (state.rain) toast('Rain sweeps over the valley');
  }

  const region = currentRegion(state.player.x, state.player.y);
  if (region && region.id !== state.region?.id) {
    const first = state.region !== null;
    state.region = region;
    if (first && state.started) {
      state.banner = { name: region.name, lore: REGION_LORE[region.name] ?? '', t: 0 };
    }
  }
  if (state.banner) {
    state.banner.t += dt;
    if (state.banner.t > 3.6) state.banner = null;
  }
  if (state.toastT > 0) {
    state.toastT -= dt;
    if (state.toastT <= 0) toastEl.classList.remove('show');
  }
  for (const particle of state.particles) {
    particle.age += dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 130 * dt;
  }
  state.particles = state.particles.filter((particle) => particle.age < particle.life);
}

function handleActions() {
  if (consumePress('KeyM') || (state.mapOpen && consumePress('Escape'))) {
    state.mapOpen = !state.mapOpen;
    audio.blip('map');
  }
  if (state.mapOpen) return;
  if (consumePress('KeyF')) {
    if (state.mounted) {
      state.mounted = false;
      state.horse.x = state.player.x + 70;
      state.horse.y = state.player.y + 24;
      toast('Dismounted');
    } else if (distance(state.player.x, state.player.y, state.horse.x, state.horse.y) < 150) {
      state.mounted = true;
      audio.blip('horse');
      toast('Riding Bramble — Shift is not needed, she is fast');
    }
  }
  if (consumePress('Space')) swingSword();
  if (consumePress('KeyE')) {
    if (state.dialogue) {
      state.dialogue.index += 1;
      if (state.dialogue.index >= state.dialogue.lines.length) state.dialogue = null;
      else state.dialogue.line = state.dialogue.lines[state.dialogue.index];
    } else {
      const target = nearestInteractable();
      if (target && target.kind !== 'horse') interact(target);
    }
  }
  if (mouse.clicked && state.started) {
    const world = screenToWorld(mouse.x, mouse.y);
    const enemyNear = state.enemies.some((enemy) => enemy.respawnT <= 0
      && distance(world.x, world.y, enemy.x, enemy.y) < 90);
    if (enemyNear) {
      state.heading = Math.atan2(world.y - state.player.y, world.x - state.player.x);
      swingSword();
    } else if (!insideLake(world.x, world.y, -20)) {
      state.waypoint = { x: world.x, y: world.y };
      burst(world.x, world.y - 10, PALETTE.gold, 8, 70);
    }
  }
  if (mouse.wheel !== 0) {
    state.camera.zoom = Math.max(0.72, Math.min(1.4, state.camera.zoom - mouse.wheel * 0.09));
  }
}

function screenToWorld(sx, sy) {
  const cam = state.camera;
  return {
    x: cam.x + (sx - VIEW.width / 2) / cam.zoom,
    y: cam.y + (sy - VIEW.height / 2) / cam.zoom,
  };
}

function drawRouteTrail(target) {
  if (!target) return;
  const p = state.player;
  const total = distance(p.x, p.y, target.x, target.y);
  const steps = Math.min(26, Math.floor(total / 64));
  for (let i = 1; i <= steps; i += 1) {
    const t = (i * 64) / total;
    const x = p.x + (target.x - p.x) * t;
    const y = p.y + (target.y - p.y) * t;
    const pulse = 0.72 + Math.sin(state.time * 4.4 - i * 0.75) * 0.28;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.gold;
    ctx.strokeStyle = 'rgba(90,60,10,0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x, y - 6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(x, y - 6, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawSwordSwing() {
  const p = state.player;
  if (p.swing <= 0) return;
  const progress = 1 - p.swing / 0.34;
  const start = state.heading - 1.15 + progress * 2.1;
  ctx.save();
  ctx.translate(p.x, p.y - 40);
  ctx.strokeStyle = `rgba(240,248,255,${0.85 - progress * 0.5})`;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 82, start, start + 0.85);
  ctx.stroke();
  ctx.restore();
}

function drawWorld() {
  const cam = state.camera;
  const viewW = VIEW.width / cam.zoom;
  const viewH = VIEW.height / cam.zoom;
  const left = cam.x - viewW / 2;
  const top = cam.y - viewH / 2;
  ctx.save();
  ctx.translate(VIEW.width / 2, VIEW.height / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
  ctx.drawImage(
    terrain,
    left * 0.5, top * 0.5, viewW * 0.5, viewH * 0.5,
    left, top, viewW, viewH,
  );

  // Animated sparkle on the lake surface.
  if (left < 3400 && left + viewW > 1900 && top < 2000 && top + viewH > 980) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 42; i += 1) {
      const x = 2050 + ((i * 173 + Math.sin(state.time * 0.7 + i) * 26) % 1200);
      const y = 1120 + ((i * 97) % 700);
      if (!insideLake(x, y, -60)) continue;
      const tw = 0.35 + Math.sin(state.time * 2.4 + i * 1.7) * 0.3;
      ctx.globalAlpha = Math.max(0, tw);
      ctx.beginPath();
      ctx.ellipse(x, y, 17, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawRouteTrail(state.waypoint ?? state.questTarget);
  if (state.waypoint) {
    drawQuestMarker(ctx, state.waypoint.x, state.waypoint.y, state.time, 'Waypoint');
  }

  // Everything with a y position draws in painter's order.
  const drawables = [];
  for (const prop of props) {
    if (prop.x < left - 240 || prop.x > left + viewW + 240) continue;
    if (prop.y < top - 300 || prop.y > top + viewH + 160) continue;
    drawables.push({ y: prop.y, draw: () => drawProp(ctx, prop, state.time, state.night) });
  }
  for (const beacon of state.beacons) {
    drawables.push({ y: beacon.y, draw: () => drawBeacon(ctx, beacon, state.time, state.night) });
  }
  for (const herb of state.herbs) {
    if (!herb.taken) drawables.push({ y: herb.y, draw: () => drawCollectible(ctx, herb, state.time) });
  }
  for (const crystal of state.crystals) {
    if (!crystal.taken) drawables.push({ y: crystal.y, draw: () => drawCollectible(ctx, crystal, state.time) });
  }
  for (const npc of state.npcs) {
    drawables.push({ y: npc.y, draw: () => drawCharacter(ctx, npc, state.time) });
  }
  for (const enemy of state.enemies) {
    if (enemy.respawnT <= 0) {
      drawables.push({ y: enemy.y, draw: () => drawEnemy(ctx, enemy, state.time) });
    }
  }
  if (!state.mounted) {
    drawables.push({ y: state.horse.y, draw: () => drawHorse(ctx, state.horse, state.time, false) });
  }
  drawables.push({
    y: state.player.y + (state.mounted ? 18 : 0),
    draw: () => {
      if (state.mounted) {
        drawHorse(ctx, state.horse, state.time, true);
        drawCharacter(ctx, { ...state.player, y: state.player.y - 34 }, state.time);
      } else {
        drawCharacter(ctx, state.player, state.time);
      }
      drawSwordSwing();
    },
  });
  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  if (state.questTarget && !state.mapOpen) {
    drawQuestMarker(ctx, state.questTarget.x, state.questTarget.y, state.time, state.questTarget.label);
  }
  for (const particle of state.particles) {
    ctx.save();
    ctx.globalAlpha = 1 - particle.age / particle.life;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Drifting cloud shadows.
  ctx.save();
  ctx.fillStyle = 'rgba(30,40,30,0.13)';
  for (let i = 0; i < 5; i += 1) {
    const x = ((state.time * 14 + i * 340) % (VIEW.width + 520)) - 260;
    const y = 90 + i * 150 + Math.sin(state.time * 0.2 + i) * 22;
    ctx.beginPath();
    ctx.ellipse(x, y, 210, 54, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 120, y + 18, 150, 42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Dawn/dusk warmth, night darkness and stars.
  const sun = Math.sin((state.timeOfDay - 0.25) * Math.PI * 2);
  if (sun > -0.25 && sun < 0.42) {
    ctx.fillStyle = `rgba(255,150,70,${(0.42 - Math.abs(sun - 0.08)) * 0.34})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (state.night > 0.02) {
    ctx.fillStyle = `rgba(12,16,44,${state.night * 0.46})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i += 1) {
      const x = (i * 149) % VIEW.width;
      const y = (i * 83) % 360;
      ctx.globalAlpha = state.night * (0.35 + ((i * 37) % 10) / 16);
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  }
  if (state.rain > 0) {
    ctx.strokeStyle = 'rgba(190,220,245,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 130; i += 1) {
      const x = (i * 97 + state.time * 260) % VIEW.width;
      const y = (i * 61 + state.time * 620) % VIEW.height;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
  }
  const vignette = ctx.createRadialGradient(
    VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.42,
    VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.86,
  );
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(20,12,4,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawHud() {
  if (!state.started) return;
  drawVitals(ctx, state);
  drawCompass(ctx, state);
  drawMinimap(ctx, state, terrain);
  drawQuestTracker(ctx, state);
  drawInventory(ctx, state);
  if (state.banner) drawRegionBanner(ctx, state.banner);
  if (state.dialogue) drawDialogue(ctx, state.dialogue);
  else if (!state.mapOpen) {
    const target = nearestInteractable();
    if (target) drawPrompt(ctx, target.label);
  }
  if (state.mapOpen) drawWorldMap(ctx, state, terrain);
}

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  state.time += dt;
  if (state.started && !state.mapOpen) {
    handleActions();
    if (!state.dialogue) {
      updatePlayer(dt);
      updateEnemies(dt);
    }
    updateNpcs(dt);
    updateWorld(dt);
  } else if (state.started) {
    handleActions();
    updateWorld(dt);
  }
  const cam = state.camera;
  const lookX = state.player.x + Math.cos(state.heading) * 70;
  const lookY = state.player.y + Math.sin(state.heading) * 46;
  cam.x += (lookX - cam.x) * Math.min(1, dt * 4.2);
  cam.y += (lookY - cam.y) * Math.min(1, dt * 4.2);
  cam.x = Math.max(VIEW.width / cam.zoom / 2 - 120, Math.min(WORLD.width - VIEW.width / cam.zoom / 2 + 120, cam.x));
  cam.y = Math.max(VIEW.height / cam.zoom / 2 - 90, Math.min(WORLD.height - VIEW.height / cam.zoom / 2 + 90, cam.y));
  drawWorld();
  drawHud();
  endFrame();
  requestAnimationFrame(frame);
}

function beginJourney() {
  if (state.started) return;
  state.started = true;
  titleCard.classList.add('hidden');
  audio.start();
  if (!shotMode && state.questIndex === 0) {
    say('Mayor Odessa', QUESTS[0].dialogue);
  }
  toast('Follow the golden trail — M opens the world map');
}

// Screenshot scenes: deterministic poses that show the whole game at a
// glance (town and quest, the lake ride, the world map, Frostpeak dusk).
function applyShotScene(name) {
  state.started = true;
  titleCard.classList.add('hidden');
  const p = state.player;
  if (name === 'town') {
    p.x = 1064; p.y = 2746; p.facing = 1; state.heading = -0.5;
    state.horse.x = 1196; state.horse.y = 2806;
    state.timeOfDay = 0.665;
    state.questIndex = 0;
    state.camera.zoom = 0.86;
  } else if (name === 'lake') {
    p.x = 2140; p.y = 2020; p.facing = 1; state.heading = 0.08;
    state.mounted = true;
    state.horse.x = p.x; state.horse.y = p.y + 16; state.horse.facing = 1;
    state.timeOfDay = 0.44;
    state.questIndex = 2;
    state.beacons[0].lit = true;
    state.beacons[1].lit = true;
    state.inventory.letter = false;
    state.inventory.herbs = 5;
  } else if (name === 'map') {
    p.x = 2520; p.y = 2160; p.facing = 1; state.heading = 0.4;
    state.timeOfDay = 0.5;
    state.questIndex = 3;
    state.beacons.forEach((beacon) => { beacon.lit = true; });
    state.inventory.letter = false;
    state.inventory.herbs = 5;
    state.mapOpen = true;
  } else if (name === 'peak') {
    p.x = 4436; p.y = 884; p.facing = 1; state.heading = -1.35;
    state.horse.x = 4312; state.horse.y = 946; state.horse.facing = 1;
    state.camera.zoom = 0.94;
    state.timeOfDay = 0.755;
    state.questIndex = 4;
    state.beacons.forEach((beacon) => { beacon.lit = true; });
    state.inventory.letter = false;
    state.inventory.herbs = 5;
  }
  p.coins = 148;
  p.xp = 260;
  p.level = 3;
  state.camera.x = p.x;
  state.camera.y = p.y;
  state.region = currentRegion(p.x, p.y);
  refreshQuest();
}

attachInput(canvas);
loadGame();
refreshQuest();
state.region = currentRegion(state.player.x, state.player.y);
document.getElementById('play-button').addEventListener('click', beginJourney);
canvas.addEventListener('mousedown', () => { if (!state.started) beginJourney(); });
if (shotMode) applyShotScene(shotMode);
requestAnimationFrame(frame);

// A small handle for automated play checks (not used by the game itself).
window.__embervale = { state, beginJourney, LANDMARKS };
