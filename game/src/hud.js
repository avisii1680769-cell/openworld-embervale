// Heads-up display: vitals, compass, minimap, quest tracker, dialogue box,
// region banner and the full world map. The map reuses the terrain painting
// so what the player navigates by is exactly the world they walk.
import { WORLD, VIEW, PALETTE, LANDMARKS, REGIONS } from './config.js';
import { TERRAIN_SCALE } from './world.js';

function panel(ctx, x, y, w, h, radius = 14) {
  ctx.save();
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function bar(ctx, x, y, w, h, fraction, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, Math.max(0, (w - 4) * Math.min(1, fraction)), h - 4, (h - 4) / 2);
  ctx.fill();
}

export function drawVitals(ctx, state) {
  const { player } = state;
  panel(ctx, 18, 16, 318, 104);
  // Portrait medallion.
  ctx.save();
  ctx.beginPath();
  ctx.arc(62, 68, 34, 0, Math.PI * 2);
  ctx.clip();
  const grad = ctx.createLinearGradient(28, 34, 96, 102);
  grad.addColorStop(0, '#f2d492');
  grad.addColorStop(1, '#b0513c');
  ctx.fillStyle = grad;
  ctx.fillRect(28, 34, 68, 68);
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(62, 66, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3d22';
  ctx.beginPath();
  ctx.arc(60, 60, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3e6d4e';
  ctx.beginPath();
  ctx.moveTo(40, 102);
  ctx.quadraticCurveTo(62, 78, 84, 102);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(62, 68, 34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Wren of Emberfall', 110, 48);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText(`Level ${player.level}  ·  ${player.coins} coins  ·  ${player.xp} xp`, 110, 70);
  bar(ctx, 110, 80, 204, 13, player.hp / player.maxHp, '#e86a5a');
  bar(ctx, 110, 98, 204, 10, player.stamina / 100, '#7ab648');
}

export function drawCompass(ctx, state) {
  const cx = VIEW.width / 2;
  panel(ctx, cx - 210, 14, 420, 44, 22);
  const heading = state.heading; // radians, 0 = east
  const points = [
    ['E', 0], ['SE', Math.PI / 4], ['S', Math.PI / 2], ['SW', 3 * Math.PI / 4],
    ['W', Math.PI], ['NW', -3 * Math.PI / 4], ['N', -Math.PI / 2], ['NE', -Math.PI / 4],
  ];
  ctx.textAlign = 'center';
  for (const [label, angle] of points) {
    let diff = angle - heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > 1.25) continue;
    const x = cx + diff * 150;
    const major = label.length === 1;
    ctx.font = major ? 'bold 21px Georgia, serif' : '15px Georgia, serif';
    ctx.fillStyle = label === 'N' ? '#e86a5a' : major ? '#fff6dd' : '#cbbf9e';
    ctx.fillText(label, x, 44);
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(cx - 7, 16);
  ctx.lineTo(cx + 7, 16);
  ctx.lineTo(cx, 27);
  ctx.closePath();
  ctx.fill();
  // Clock: sun or moon plus the hour.
  const hour = Math.floor(state.timeOfDay * 24);
  const minute = Math.floor((state.timeOfDay * 24 - hour) * 60);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.night > 0.5 ? '☾' : '☀'} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`, cx + 196, 44);
}

export function drawMinimap(ctx, state, terrain) {
  const size = 216;
  const x0 = VIEW.width - size - 18;
  const y0 = 16;
  const cx = x0 + size / 2;
  const cy = y0 + size / 2;
  const range = 1150; // world pixels shown across the minimap
  const scale = size / range;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#5d8f43';
  ctx.fillRect(x0, y0, size, size);
  ctx.drawImage(
    terrain,
    (state.player.x - range / 2) * TERRAIN_SCALE,
    (state.player.y - range / 2) * TERRAIN_SCALE,
    range * TERRAIN_SCALE,
    range * TERRAIN_SCALE,
    x0, y0, size, size,
  );
  const toMap = (wx, wy) => [cx + (wx - state.player.x) * scale, cy + (wy - state.player.y) * scale];
  // Route to the quest target across the minimap.
  if (state.questTarget) {
    const [tx, ty] = toMap(state.questTarget.x, state.questTarget.y);
    ctx.strokeStyle = 'rgba(255,214,110,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([2, 7]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    const pulse = 7 + Math.sin(state.time * 4) * 2;
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(Math.max(x0 + 12, Math.min(x0 + size - 12, tx)),
      Math.max(y0 + 12, Math.min(y0 + size - 12, ty)), pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a5410';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  for (const mark of LANDMARKS) {
    const [mx, my] = toMap(mark.x, mark.y);
    if (mx < x0 || mx > x0 + size || my < y0 || my > y0 + size) continue;
    ctx.fillStyle = '#fff6dd';
    ctx.beginPath();
    ctx.arc(mx, my, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Player arrow.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.heading);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2b1d10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-9, -8);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-9, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(30,20,10,0.8)';
  const regionName = state.region?.name ?? '';
  ctx.strokeText(regionName, cx, y0 + size + 24);
  ctx.fillStyle = '#fff6dd';
  ctx.fillText(regionName, cx, y0 + size + 24);
}

export function drawQuestTracker(ctx, state) {
  const quest = state.quest;
  if (!quest) return;
  const x = 18;
  const y = 140;
  const w = 348;
  panel(ctx, x, y, w, state.questProgress ? 176 : 150);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`◆ MAIN QUEST ${state.questIndex + 1} / ${state.questTotal}`, x + 18, y + 30);
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(quest.title, x + 18, y + 60);
  ctx.font = '16.5px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  wrapText(ctx, quest.brief, x + 18, y + 86, w - 36, 21, 2);
  if (state.questTarget) {
    const dist = Math.round(Math.hypot(
      state.questTarget.x - state.player.x, state.questTarget.y - state.player.y) / 10);
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`➤ ${state.questTarget.label} · ${dist} m`, x + 18, y + 138);
  }
  if (state.questProgress) {
    ctx.fillStyle = '#b8e6a0';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`✓ ${state.questProgress}`, x + 18, y + 164);
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1;
      if (lines >= maxLines) return;
      line = word;
    } else {
      line = trial;
    }
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

export function drawInventory(ctx, state) {
  const items = [
    ['✉', 'Letter', state.inventory.letter ? 1 : 0],
    ['✿', 'Moonherbs', state.inventory.herbs],
    ['◆', 'Sun crystals', state.inventory.crystals],
    ['♞', state.mounted ? 'Riding' : 'Horse', state.mounted ? 'F' : 'F'],
  ];
  const w = 92;
  const x0 = VIEW.width / 2 - (items.length * (w + 10)) / 2;
  const y0 = VIEW.height - 92;
  items.forEach(([icon, label, count], i) => {
    const x = x0 + i * (w + 10);
    panel(ctx, x, y0, w, 74, 12);
    ctx.textAlign = 'center';
    ctx.font = '30px Georgia, serif';
    ctx.fillStyle = count ? '#ffe9b8' : 'rgba(255,246,221,0.35)';
    ctx.fillText(icon, x + w / 2, y0 + 38);
    ctx.font = '13.5px Georgia, serif';
    ctx.fillStyle = '#e8dcc0';
    ctx.fillText(count && count !== 'F' ? `${label} ×${count}` : label, x + w / 2, y0 + 60);
  });
}

export function drawPrompt(ctx, text) {
  ctx.font = 'bold 19px Georgia, serif';
  const w = ctx.measureText(text).width + 56;
  panel(ctx, VIEW.width / 2 - w / 2, VIEW.height - 168, w, 46, 23);
  ctx.fillStyle = '#fff6dd';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.width / 2, VIEW.height - 138);
}

export function drawDialogue(ctx, dialogue) {
  const w = 860;
  const x = VIEW.width / 2 - w / 2;
  const y = VIEW.height - 218;
  panel(ctx, x, y, w, 128, 16);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(dialogue.speaker, x + 28, y + 38);
  ctx.fillStyle = '#fff6dd';
  ctx.font = '20px Georgia, serif';
  wrapText(ctx, dialogue.line, x + 28, y + 72, w - 56, 26, 2);
  ctx.fillStyle = '#cbbf9e';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('E ▸', x + w - 24, y + 108);
}

export function drawRegionBanner(ctx, banner) {
  const alpha = Math.min(1, banner.t / 0.5, (3.6 - banner.t) / 0.8);
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(30,20,10,0.75)';
  ctx.strokeText(banner.name, VIEW.width / 2, 138);
  ctx.fillStyle = '#fff6dd';
  ctx.fillText(banner.name, VIEW.width / 2, 138);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.lineWidth = 5;
  ctx.strokeText(banner.lore, VIEW.width / 2, 170);
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText(banner.lore, VIEW.width / 2, 170);
  ctx.restore();
}

export function drawWorldMap(ctx, state, terrain) {
  ctx.fillStyle = 'rgba(16,11,6,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const mapW = 900;
  const mapH = mapW * (WORLD.height / WORLD.width);
  const x0 = 44;
  const y0 = (VIEW.height - mapH) / 2;
  panel(ctx, x0 - 14, y0 - 14, mapW + 28, mapH + 28, 18);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x0, y0, mapW, mapH, 10);
  ctx.clip();
  ctx.drawImage(terrain, 0, 0, WORLD.width * TERRAIN_SCALE, WORLD.height * TERRAIN_SCALE, x0, y0, mapW, mapH);
  const toMap = (wx, wy) => [x0 + (wx / WORLD.width) * mapW, y0 + (wy / WORLD.height) * mapH];
  // Golden route from the player to the quest target.
  if (state.questTarget) {
    const [px, py] = toMap(state.player.x, state.player.y);
    const [tx, ty] = toMap(state.questTarget.x, state.questTarget.y);
    ctx.strokeStyle = 'rgba(255,214,110,0.98)';
    ctx.lineWidth = 4;
    ctx.setLineDash([3, 9]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo((px + tx) / 2, Math.min(py, ty) - 46, tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    const pulse = 11 + Math.sin(state.time * 4) * 3;
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(tx, ty, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a5410';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#5a3d10';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', tx, ty + 6);
  }
  // Region names in a cartographer's hand.
  ctx.textAlign = 'center';
  for (const region of REGIONS) {
    const [rx, ry] = toMap(region.x, region.y);
    ctx.font = 'bold 21px Georgia, serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(43,29,16,0.72)';
    ctx.strokeText(region.name, rx, ry - 26);
    ctx.fillStyle = '#fff6dd';
    ctx.fillText(region.name, rx, ry - 26);
  }
  for (const mark of LANDMARKS) {
    const [mx, my] = toMap(mark.x, mark.y);
    ctx.fillStyle = '#fff6dd';
    ctx.strokeStyle = '#2b1d10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '14.5px Georgia, serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(43,29,16,0.72)';
    ctx.strokeText(mark.name, mx, my + 22);
    ctx.fillStyle = '#ffeec4';
    ctx.fillText(mark.name, mx, my + 22);
  }
  const [px, py] = toMap(state.player.x, state.player.y);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(state.heading);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2b1d10';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(15, 0);
  ctx.lineTo(-10, -9);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-10, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // Side panel: the journey so far.
  const sx = x0 + mapW + 44;
  panel(ctx, sx, y0 - 14, VIEW.width - sx - 30, mapH + 28, 18);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Embervale', sx + 24, y0 + 34);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('The Crown Road', sx + 24, y0 + 60);
  if (state.quest) {
    ctx.fillStyle = '#fff6dd';
    ctx.font = 'bold 19px Georgia, serif';
    wrapText(ctx, state.quest.title, sx + 24, y0 + 104, VIEW.width - sx - 78, 24, 2);
    ctx.font = '15.5px Georgia, serif';
    ctx.fillStyle = '#e8dcc0';
    wrapText(ctx, state.quest.brief, sx + 24, y0 + 158, VIEW.width - sx - 78, 21, 4);
  }
  ctx.font = '15.5px Georgia, serif';
  ctx.fillStyle = '#ffe9b8';
  const lines = [
    `Quests done: ${state.questIndex} / ${state.questTotal}`,
    `Coins: ${state.player.coins}`,
    `Level: ${state.player.level} (${state.player.xp} xp)`,
    '',
    'WASD move · Shift sprint',
    'E talk · F horse · Space sword',
    'Click: set waypoint',
    'M / Esc: close map',
  ];
  lines.forEach((line, i) => ctx.fillText(line, sx + 24, y0 + 268 + i * 26));
}
