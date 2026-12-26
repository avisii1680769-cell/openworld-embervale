// All world-space drawing: props, buildings, landmarks, characters, the
// horse, enemies and collectibles. Top-down with soft drop shadows and a
// hint of height on roofs and canopies so the valley reads at a glance.
import { PALETTE } from './config.js';

function shadow(ctx, x, y, rx, ry, alpha = 0.22) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#1d2b12';
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.35, y + ry * 0.4, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const CANOPY = ['#3f7a34', '#4c8a3a', '#5b9a44', '#6fae4e'];
const FLOWER_COLORS = ['#e86a92', '#f2c14e', '#ffffff', '#b388e8'];

export function drawTree(ctx, prop, time) {
  const s = prop.scale;
  const sway = Math.sin(time * 0.9 + prop.x * 0.01) * 2.2;
  shadow(ctx, prop.x, prop.y, 34 * s, 13 * s);
  ctx.fillStyle = '#6b4526';
  ctx.fillRect(prop.x - 5 * s, prop.y - 26 * s, 10 * s, 28 * s);
  const base = CANOPY[prop.variant % CANOPY.length];
  const blobs = [[0, -62, 40], [-30, -42, 29], [30, -44, 30], [-12, -84, 27], [16, -80, 25]];
  for (const [dx, dy, r] of blobs) {
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(prop.x + dx * s + sway, prop.y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,220,0.20)';
  ctx.beginPath();
  ctx.arc(prop.x - 14 * s + sway, prop.y - 78 * s, 20 * s, 0, Math.PI * 2);
  ctx.fill();
  if (prop.variant === 1) {
    ctx.fillStyle = '#e86a5a';
    for (let i = 0; i < 6; i += 1) {
      const a = i * 1.07 + prop.x;
      ctx.beginPath();
      ctx.arc(prop.x + Math.cos(a) * 30 * s + sway, prop.y - 58 * s + Math.sin(a) * 24 * s, 4.4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawPine(ctx, prop) {
  const s = prop.scale;
  shadow(ctx, prop.x, prop.y, 28 * s, 11 * s);
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(prop.x - 4 * s, prop.y - 18 * s, 8 * s, 20 * s);
  const tiers = [[46, -16], [36, -48], [25, -78], [14, -104]];
  tiers.forEach(([w, dy], i) => {
    ctx.fillStyle = ['#2f6136', '#35703e', '#3d7f47', '#478f52'][i];
    ctx.beginPath();
    ctx.moveTo(prop.x - w * s, prop.y + dy * s);
    ctx.lineTo(prop.x, prop.y + (dy - 42) * s);
    ctx.lineTo(prop.x + w * s, prop.y + dy * s);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.moveTo(prop.x - 9 * s, prop.y - 128 * s);
  ctx.lineTo(prop.x, prop.y - 146 * s);
  ctx.lineTo(prop.x + 9 * s, prop.y - 128 * s);
  ctx.closePath();
  ctx.fill();
}

export function drawHouse(ctx, prop, time) {
  const s = prop.scale;
  const w = 118 * s;
  const h = 86 * s;
  const x = prop.x - w / 2;
  const y = prop.y - h / 2;
  shadow(ctx, prop.x, prop.y + h * 0.32, w * 0.58, 20 * s, 0.26);
  ctx.fillStyle = prop.variant === 2 ? PALETTE.wallStone : PALETTE.wallCream;
  roundRect(ctx, x, y, w, h, 8 * s);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,30,0.45)';
  ctx.lineWidth = 3 * s;
  ctx.stroke();
  // Timber framing.
  ctx.strokeStyle = PALETTE.timber;
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(x + 8 * s, y + h);
  ctx.lineTo(x + 8 * s, y + 26 * s);
  ctx.moveTo(x + w - 8 * s, y + h);
  ctx.lineTo(x + w - 8 * s, y + 26 * s);
  ctx.stroke();
  // Roof: two slopes with a ridge, shingle lines and a chimney.
  const roofColors = [PALETTE.roofRed, PALETTE.roofBlue, PALETTE.roofGold];
  ctx.fillStyle = roofColors[prop.variant % 3];
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y + 30 * s);
  ctx.lineTo(prop.x, y - 44 * s);
  ctx.lineTo(x + w + 12 * s, y + 30 * s);
  ctx.lineTo(x + w - 6 * s, y + 44 * s);
  ctx.lineTo(x + 6 * s, y + 44 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2.4 * s;
  for (let i = 1; i <= 3; i += 1) {
    const t = i / 4;
    ctx.beginPath();
    ctx.moveTo(x - 12 * s + (w / 2 + 12 * s) * t, y + 30 * s - 74 * s * t);
    ctx.lineTo(x + w + 12 * s - (w / 2 + 12 * s) * t, y + 30 * s - 74 * s * t);
    ctx.stroke();
  }
  ctx.fillStyle = '#9a8d7a';
  ctx.fillRect(x + w * 0.68, y - 40 * s, 15 * s, 30 * s);
  const puff = (time * 0.35 + prop.x * 0.001) % 1;
  ctx.fillStyle = `rgba(255,255,255,${0.5 - puff * 0.4})`;
  ctx.beginPath();
  ctx.arc(x + w * 0.68 + 8 * s + puff * 16 * s, y - 48 * s - puff * 34 * s, (6 + puff * 10) * s, 0, Math.PI * 2);
  ctx.fill();
  // Door and glowing windows.
  ctx.fillStyle = '#6b4526';
  roundRect(ctx, prop.x - 13 * s, y + h - 42 * s, 26 * s, 42 * s, 10 * s);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  for (const dx of [-38, 38]) {
    roundRect(ctx, prop.x + dx * s - 10 * s, y + h - 52 * s, 20 * s, 20 * s, 4 * s);
    ctx.fill();
    ctx.strokeStyle = PALETTE.timber;
    ctx.lineWidth = 2.4 * s;
    ctx.stroke();
  }
}

export function drawStall(ctx, prop) {
  const s = prop.scale;
  const colors = ['#c94f4f', '#4a7ab5', '#57a05a', '#c98a2d'];
  shadow(ctx, prop.x, prop.y + 16 * s, 44 * s, 13 * s);
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(prop.x - 38 * s, prop.y - 4 * s, 76 * s, 26 * s);
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 ? '#f6ecd8' : colors[prop.variant % 4];
    ctx.beginPath();
    ctx.moveTo(prop.x - 48 * s + i * 16 * s, prop.y - 34 * s);
    ctx.lineTo(prop.x - 40 * s + i * 16 * s, prop.y - 52 * s);
    ctx.lineTo(prop.x - 24 * s + i * 16 * s, prop.y - 52 * s);
    ctx.lineTo(prop.x - 32 * s + i * 16 * s, prop.y - 34 * s);
    ctx.closePath();
    ctx.fill();
  }
  const goods = ['#e86a5a', '#f2c14e', '#7ab648'];
  goods.forEach((color, i) => {
    ctx.fillStyle = color;
    for (let j = 0; j < 4; j += 1) {
      ctx.beginPath();
      ctx.arc(prop.x - 26 * s + i * 26 * s + (j % 2) * 9 * s, prop.y + 4 * s + Math.floor(j / 2) * 9 * s, 5.4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function drawLamp(ctx, prop, night) {
  shadow(ctx, prop.x, prop.y, 12, 5, 0.18);
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(prop.x, prop.y);
  ctx.lineTo(prop.x, prop.y - 52);
  ctx.stroke();
  if (night > 0.15) {
    const glow = ctx.createRadialGradient(prop.x, prop.y - 58, 2, prop.x, prop.y - 58, 74);
    glow.addColorStop(0, `rgba(255,205,110,${0.55 * night})`);
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(prop.x, prop.y - 58, 74, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffd98a';
  roundRect(ctx, prop.x - 8, prop.y - 68, 16, 20, 4);
  ctx.fill();
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

export function drawCactus(ctx, prop) {
  const s = prop.scale;
  shadow(ctx, prop.x, prop.y, 20 * s, 8 * s);
  ctx.fillStyle = '#4e8a4a';
  roundRect(ctx, prop.x - 9 * s, prop.y - 64 * s, 18 * s, 66 * s, 9 * s);
  ctx.fill();
  roundRect(ctx, prop.x - 30 * s, prop.y - 44 * s, 12 * s, 26 * s, 6 * s);
  ctx.fill();
  roundRect(ctx, prop.x + 18 * s, prop.y - 54 * s, 12 * s, 30 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = '#e86a92';
  ctx.beginPath();
  ctx.arc(prop.x, prop.y - 68 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawRock(ctx, prop) {
  const s = prop.scale;
  shadow(ctx, prop.x, prop.y, 30 * s, 11 * s);
  ctx.fillStyle = ['#8d8a94', '#7d7a86', '#9b98a2'][prop.variant % 3];
  ctx.beginPath();
  ctx.moveTo(prop.x - 34 * s, prop.y);
  ctx.lineTo(prop.x - 18 * s, prop.y - 34 * s);
  ctx.lineTo(prop.x + 8 * s, prop.y - 46 * s);
  ctx.lineTo(prop.x + 34 * s, prop.y - 16 * s);
  ctx.lineTo(prop.x + 30 * s, prop.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.moveTo(prop.x - 8 * s, prop.y - 40 * s);
  ctx.lineTo(prop.x + 8 * s, prop.y - 46 * s);
  ctx.lineTo(prop.x + 18 * s, prop.y - 30 * s);
  ctx.lineTo(prop.x + 2 * s, prop.y - 28 * s);
  ctx.closePath();
  ctx.fill();
}

export function drawPillar(ctx, prop) {
  const s = prop.scale;
  const broken = prop.variant % 2 === 0;
  shadow(ctx, prop.x, prop.y, 24 * s, 9 * s);
  ctx.fillStyle = '#b8ab94';
  ctx.fillRect(prop.x - 17 * s, prop.y - 8 * s, 34 * s, 10 * s);
  const height = broken ? 44 : 96;
  ctx.fillStyle = '#cfc0a4';
  ctx.fillRect(prop.x - 13 * s, prop.y - height * s, 26 * s, height * s);
  ctx.strokeStyle = 'rgba(90,75,55,0.5)';
  ctx.lineWidth = 2;
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.moveTo(prop.x + dx * s, prop.y - height * s);
    ctx.lineTo(prop.x + dx * s, prop.y - 8 * s);
    ctx.stroke();
  }
  if (!broken) {
    ctx.fillStyle = '#b8ab94';
    ctx.fillRect(prop.x - 18 * s, prop.y - 106 * s, 36 * s, 12 * s);
  }
}

export function drawSmallProp(ctx, prop, time) {
  const s = prop.scale;
  if (prop.kind === 'reeds') {
    ctx.strokeStyle = '#4c7a3e';
    ctx.lineWidth = 2.8 * s;
    for (let i = -2; i <= 2; i += 1) {
      const sway = Math.sin(time * 1.4 + prop.x * 0.02 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(prop.x + i * 7 * s, prop.y);
      ctx.quadraticCurveTo(prop.x + i * 7 * s + sway, prop.y - 19 * s, prop.x + i * 8 * s + sway * 1.6, prop.y - 34 * s);
      ctx.stroke();
    }
  } else if (prop.kind === 'flowers') {
    ctx.fillStyle = FLOWER_COLORS[prop.variant % 4];
    for (let i = 0; i < 7; i += 1) {
      const a = i * 0.9 + prop.x;
      ctx.beginPath();
      ctx.arc(prop.x + Math.cos(a) * 16 * s, prop.y + Math.sin(a) * 9 * s, 4.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (prop.kind === 'grassTuft') {
    ctx.strokeStyle = '#5d8f43';
    ctx.lineWidth = 3 * s;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(prop.x + i * 6 * s, prop.y);
      ctx.lineTo(prop.x + i * 9 * s, prop.y - 18 * s);
      ctx.stroke();
    }
  } else if (prop.kind === 'bones') {
    ctx.strokeStyle = '#efe6d0';
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.arc(prop.x, prop.y, 26 * s, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      const a = Math.PI * (1.15 + i * 0.24);
      ctx.beginPath();
      ctx.moveTo(prop.x + Math.cos(a) * 26 * s, prop.y + Math.sin(a) * 26 * s);
      ctx.lineTo(prop.x + Math.cos(a) * 40 * s, prop.y + Math.sin(a) * 40 * s);
      ctx.stroke();
    }
  } else if (prop.kind === 'rubble') {
    ctx.fillStyle = '#a99c86';
    for (let i = 0; i < 5; i += 1) {
      const a = i * 1.3 + prop.y;
      ctx.beginPath();
      ctx.ellipse(prop.x + Math.cos(a) * 18 * s, prop.y + Math.sin(a) * 8 * s, 13 * s, 8 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawWindmill(ctx, prop, time) {
  shadow(ctx, prop.x, prop.y + 40, 66, 20, 0.26);
  ctx.fillStyle = PALETTE.wallCream;
  ctx.beginPath();
  ctx.moveTo(prop.x - 42, prop.y + 52);
  ctx.lineTo(prop.x - 26, prop.y - 96);
  ctx.lineTo(prop.x + 26, prop.y - 96);
  ctx.lineTo(prop.x + 42, prop.y + 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.roofRed;
  ctx.beginPath();
  ctx.moveTo(prop.x - 36, prop.y - 92);
  ctx.lineTo(prop.x, prop.y - 140);
  ctx.lineTo(prop.x + 36, prop.y - 92);
  ctx.closePath();
  ctx.fill();
  const angle = time * 0.55;
  ctx.save();
  ctx.translate(prop.x, prop.y - 104);
  ctx.rotate(angle);
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = 'rgba(246,236,216,0.92)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, -26);
    ctx.lineTo(20, -104);
    ctx.lineTo(2, -104);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.timber;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#6b4526';
  roundRect(ctx, prop.x - 13, prop.y + 8, 26, 44, 10);
  ctx.fill();
}

export function drawLighthouse(ctx, prop, time, night) {
  shadow(ctx, prop.x, prop.y + 46, 58, 18, 0.26);
  for (let i = 0; i < 5; i += 1) {
    const w = 62 - i * 6;
    ctx.fillStyle = i % 2 ? '#c94f4f' : '#f6ecd8';
    ctx.fillRect(prop.x - w / 2, prop.y + 44 - (i + 1) * 42, w, 42);
  }
  ctx.fillStyle = '#3c4652';
  ctx.beginPath();
  ctx.moveTo(prop.x - 30, prop.y - 166);
  ctx.lineTo(prop.x, prop.y - 208);
  ctx.lineTo(prop.x + 30, prop.y - 166);
  ctx.closePath();
  ctx.fill();
  const beamAngle = time * 0.7;
  if (night > 0.08) {
    ctx.save();
    ctx.globalAlpha = 0.34 * night;
    ctx.fillStyle = '#ffe9a8';
    for (const flip of [0, Math.PI]) {
      ctx.beginPath();
      ctx.moveTo(prop.x, prop.y - 156);
      ctx.arc(prop.x, prop.y - 156, 430, beamAngle + flip - 0.11, beamAngle + flip + 0.11);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(prop.x, prop.y - 156, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3c4652';
  ctx.lineWidth = 4;
  ctx.stroke();
}

export function drawObservatory(ctx, prop, time) {
  shadow(ctx, prop.x, prop.y + 52, 84, 24, 0.26);
  ctx.fillStyle = '#d8cdb4';
  roundRect(ctx, prop.x - 72, prop.y - 30, 144, 88, 10);
  ctx.fill();
  ctx.fillStyle = '#5b4a8c';
  ctx.beginPath();
  ctx.arc(prop.x, prop.y - 28, 62, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  for (const dx of [-38, -14, 14, 38]) {
    ctx.beginPath();
    ctx.moveTo(prop.x + dx, prop.y - 28);
    ctx.quadraticCurveTo(prop.x + dx * 0.8, prop.y - 78, prop.x, prop.y - 90);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(prop.x + 18, prop.y - 62);
  ctx.rotate(-0.6 + Math.sin(time * 0.24) * 0.08);
  ctx.fillStyle = '#c98a2d';
  roundRect(ctx, 0, -10, 104, 20, 9);
  ctx.fill();
  ctx.fillStyle = '#8a5f17';
  ctx.fillRect(88, -13, 16, 26);
  ctx.restore();
  ctx.fillStyle = '#ffd98a';
  for (const dx of [-46, 0, 46]) {
    roundRect(ctx, prop.x + dx - 10, prop.y + 6, 20, 26, 8);
    ctx.fill();
  }
}

export function drawLandmark(ctx, prop, time, night) {
  if (prop.kind === 'windmill') return drawWindmill(ctx, prop, time);
  if (prop.kind === 'lighthouse') return drawLighthouse(ctx, prop, time, night);
  if (prop.kind === 'observatory') return drawObservatory(ctx, prop, time);
  if (prop.kind === 'hut') {
    drawHouse(ctx, { ...prop, scale: 0.92, variant: 1 }, time);
    ctx.fillStyle = '#57a05a';
    ctx.beginPath();
    ctx.arc(prop.x + 58, prop.y - 64, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6ecd8';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✿', prop.x + 58, prop.y - 57);
    return;
  }
  if (prop.kind === 'bell') {
    shadow(ctx, prop.x, prop.y + 24, 52, 16);
    ctx.strokeStyle = '#6b4a2e';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(prop.x - 44, prop.y + 26);
    ctx.lineTo(prop.x - 34, prop.y - 92);
    ctx.moveTo(prop.x + 44, prop.y + 26);
    ctx.lineTo(prop.x + 34, prop.y - 92);
    ctx.moveTo(prop.x - 48, prop.y - 92);
    ctx.lineTo(prop.x + 48, prop.y - 92);
    ctx.stroke();
    const swing = Math.sin(time * 1.1) * 0.09;
    ctx.save();
    ctx.translate(prop.x, prop.y - 92);
    ctx.rotate(swing);
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(-24, 46);
    ctx.quadraticCurveTo(-20, 2, 0, -2);
    ctx.quadraticCurveTo(20, 2, 24, 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a8791f';
    ctx.beginPath();
    ctx.arc(0, 50, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (prop.kind === 'ruin') {
    drawPillar(ctx, { ...prop, x: prop.x - 66, scale: 1.5, variant: 1 });
    drawPillar(ctx, { ...prop, x: prop.x + 66, scale: 1.5, variant: 1 });
    ctx.fillStyle = '#b8ab94';
    ctx.fillRect(prop.x - 92, prop.y - 172, 184, 26);
    ctx.fillStyle = '#8a7a5e';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ASHEN GATE', prop.x, prop.y - 153);
    return;
  }
  if (prop.kind === 'statue') {
    shadow(ctx, prop.x, prop.y + 34, 84, 22, 0.28);
    ctx.fillStyle = '#9b8f78';
    roundRect(ctx, prop.x - 70, prop.y + 6, 140, 34, 8);
    ctx.fill();
    ctx.strokeStyle = '#8d8271';
    ctx.lineWidth = 30;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(prop.x - 58, prop.y + 8);
    ctx.quadraticCurveTo(prop.x - 20, prop.y - 66, prop.x + 34, prop.y - 54);
    ctx.stroke();
    ctx.fillStyle = '#8d8271';
    ctx.beginPath();
    ctx.moveTo(prop.x + 26, prop.y - 78);
    ctx.lineTo(prop.x + 86, prop.y - 58);
    ctx.lineTo(prop.x + 34, prop.y - 34);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(prop.x - 6, prop.y - 62);
    ctx.lineTo(prop.x - 66, prop.y - 128);
    ctx.lineTo(prop.x + 26, prop.y - 96);
    ctx.closePath();
    ctx.fillStyle = 'rgba(141,130,113,0.85)';
    ctx.fill();
    ctx.fillStyle = '#e86a5a';
    ctx.beginPath();
    ctx.arc(prop.x + 52, prop.y - 62, 5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (prop.kind === 'falls') {
    const grad = ctx.createLinearGradient(prop.x, prop.y - 170, prop.x, prop.y + 90);
    grad.addColorStop(0, 'rgba(190,230,245,0.95)');
    grad.addColorStop(1, 'rgba(90,160,200,0.75)');
    ctx.fillStyle = grad;
    roundRect(ctx, prop.x - 34, prop.y - 170, 68, 252, 30);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      const offset = ((time * 130 + i * 64) % 240);
      ctx.beginPath();
      ctx.moveTo(prop.x - 22 + i * 14, prop.y - 160 + offset);
      ctx.lineTo(prop.x - 22 + i * 14, prop.y - 116 + offset);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(prop.x, prop.y + 88, 74, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (prop.kind === 'bridge') {
    ctx.save();
    ctx.translate(prop.x, prop.y);
    ctx.rotate(0.32);
    ctx.fillStyle = '#8a6238';
    roundRect(ctx, -118, -34, 236, 68, 12);
    ctx.fill();
    ctx.strokeStyle = '#6b4526';
    ctx.lineWidth = 4;
    for (let x = -104; x <= 104; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, -34);
      ctx.lineTo(x, 34);
      ctx.stroke();
    }
    ctx.strokeStyle = '#a8791f';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-118, -34);
    ctx.lineTo(118, -34);
    ctx.moveTo(-118, 34);
    ctx.lineTo(118, 34);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawProp(ctx, prop, time, night) {
  switch (prop.kind) {
    case 'tree': return drawTree(ctx, prop, time);
    case 'pine': return drawPine(ctx, prop);
    case 'house': return drawHouse(ctx, prop, time);
    case 'stall': return drawStall(ctx, prop);
    case 'lamp': return drawLamp(ctx, prop, night);
    case 'cactus': return drawCactus(ctx, prop);
    case 'rock': return drawRock(ctx, prop);
    case 'pillar': return drawPillar(ctx, prop);
    case 'reeds': case 'flowers': case 'grassTuft': case 'bones': case 'rubble':
      return drawSmallProp(ctx, prop, time);
    default: return drawLandmark(ctx, prop, time, night);
  }
}

// ---- characters ----------------------------------------------------------

export function drawCharacter(ctx, person, time) {
  const { x, y } = person;
  const moving = person.speed > 8;
  const bob = moving ? Math.abs(Math.sin(time * 11 + (person.phase ?? 0))) * 4 : Math.sin(time * 2 + (person.phase ?? 0)) * 1.2;
  const facing = person.facing ?? 1;
  shadow(ctx, x, y + 4, 20, 8, 0.3);
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Legs and boots.
  const stride = moving ? Math.sin(time * 11 + (person.phase ?? 0)) * 9 : 0;
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(stride, 2);
  ctx.moveTo(0, -18);
  ctx.lineTo(-stride, 2);
  ctx.stroke();
  // Cloak / tunic body.
  ctx.fillStyle = person.color;
  ctx.beginPath();
  ctx.moveTo(-15, 0);
  ctx.quadraticCurveTo(-17, -34, -8, -46);
  ctx.lineTo(10, -46);
  ctx.quadraticCurveTo(17, -30, 14, 0);
  ctx.quadraticCurveTo(0, 6, -15, 0);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(-3, -46, 6, 44);
  // Belt and satchel.
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(-13, -22, 27, 7);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, -21, 7, 5);
  // Arms.
  ctx.strokeStyle = person.color;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-10, -42);
  ctx.lineTo(-18, -22 + stride * 0.5);
  ctx.moveTo(11, -42);
  ctx.lineTo(19, -24 - stride * 0.5);
  ctx.stroke();
  // Head, hair, face.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(1, -58, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = person.hair ?? '#5a3d22';
  ctx.beginPath();
  ctx.arc(-1, -63, 13, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(12, -52, 6, -50);
  ctx.quadraticCurveTo(-4, -56, -12, -50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b1d10';
  ctx.beginPath();
  ctx.arc(7, -57, 1.9, 0, Math.PI * 2);
  ctx.fill();
  if (person.hat) {
    ctx.fillStyle = person.hat;
    ctx.beginPath();
    ctx.ellipse(0, -68, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-11, -68);
    ctx.lineTo(0, -94);
    ctx.lineTo(12, -68);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  if (person.name) {
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(30,20,10,0.75)';
    ctx.strokeText(person.name, x, y - 86 - bob);
    ctx.fillStyle = '#fff6dd';
    ctx.fillText(person.name, x, y - 86 - bob);
  }
}

export function drawHorse(ctx, horse, time, ridden) {
  const { x, y } = horse;
  const moving = horse.speed > 8;
  const bob = moving ? Math.abs(Math.sin(time * 9)) * 5 : 0;
  const facing = horse.facing ?? 1;
  shadow(ctx, x, y + 6, 52, 15, 0.3);
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  const gallop = moving ? Math.sin(time * 9) * 16 : 0;
  ctx.strokeStyle = '#6e4a2c';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, -26);
  ctx.lineTo(-40 + gallop, 6);
  ctx.moveTo(-24, -26);
  ctx.lineTo(-18 - gallop, 6);
  ctx.moveTo(30, -26);
  ctx.lineTo(38 - gallop, 6);
  ctx.moveTo(40, -26);
  ctx.lineTo(46 + gallop, 6);
  ctx.stroke();
  // Tail and body.
  ctx.strokeStyle = '#3d2a18';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-52, -52);
  ctx.quadraticCurveTo(-72, -30 + Math.sin(time * 3) * 5, -64, 2);
  ctx.stroke();
  ctx.fillStyle = '#8a5f36';
  ctx.beginPath();
  ctx.ellipse(0, -44, 56, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,210,0.22)';
  ctx.beginPath();
  ctx.ellipse(-8, -56, 38, 14, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Neck, head, mane, ear.
  ctx.fillStyle = '#8a5f36';
  ctx.beginPath();
  ctx.moveTo(34, -58);
  ctx.quadraticCurveTo(58, -92, 78, -88);
  ctx.lineTo(96, -70);
  ctx.quadraticCurveTo(98, -58, 84, -56);
  ctx.lineTo(58, -44);
  ctx.quadraticCurveTo(44, -38, 34, -44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3d2a18';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(40, -66);
  ctx.quadraticCurveTo(56, -96, 74, -94);
  ctx.stroke();
  ctx.fillStyle = '#6e4a2c';
  ctx.beginPath();
  ctx.moveTo(66, -92);
  ctx.lineTo(70, -108);
  ctx.lineTo(78, -94);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241708';
  ctx.beginPath();
  ctx.arc(78, -76, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // Saddle blanket and saddle.
  ctx.fillStyle = '#b0513c';
  roundRect(ctx, -26, -72, 52, 30, 7);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#5a3d22';
  roundRect(ctx, -18, -78, 38, 16, 7);
  ctx.fill();
  ctx.restore();
  if (!ridden && horse.name) {
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(30,20,10,0.7)';
    ctx.strokeText(horse.name, x, y - 118);
    ctx.fillStyle = '#ffeec4';
    ctx.fillText(horse.name, x, y - 118);
  }
}

export function drawEnemy(ctx, enemy, time) {
  const { x, y } = enemy;
  shadow(ctx, x, y + 4, 24, 9, 0.3);
  if (enemy.kind === 'wolf') {
    const facing = enemy.facing ?? 1;
    const run = enemy.speed > 8 ? Math.sin(time * 13 + enemy.phase) * 10 : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    ctx.strokeStyle = '#5c5a63';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, -18);
    ctx.lineTo(-28 + run, 4);
    ctx.moveTo(22, -18);
    ctx.lineTo(28 - run, 4);
    ctx.stroke();
    ctx.fillStyle = '#6e6c75';
    ctx.beginPath();
    ctx.ellipse(0, -30, 40, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(28, -44);
    ctx.lineTo(58, -34);
    ctx.lineTo(62, -24);
    ctx.lineTo(34, -20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(30, -46);
    ctx.lineTo(34, -62);
    ctx.lineTo(42, -46);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5c5a63';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-38, -36);
    ctx.quadraticCurveTo(-58, -26, -54, -6);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(46, -36, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    const squash = 1 + Math.sin(time * 6 + enemy.phase) * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(2 - squash, squash);
    const grad = ctx.createRadialGradient(-8, -30, 6, 0, -16, 38);
    grad.addColorStop(0, '#b8e6a0');
    grad.addColorStop(1, '#57a05a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, -18, 30, 24, 0, Math.PI, 0);
    ctx.quadraticCurveTo(30, 2, 0, 2);
    ctx.quadraticCurveTo(-30, 2, -30, -18);
    ctx.fill();
    ctx.fillStyle = '#24401f';
    ctx.beginPath();
    ctx.arc(-9, -24, 3.4, 0, Math.PI * 2);
    ctx.arc(9, -24, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#24401f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -14, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }
  if (enemy.hp < enemy.maxHp) {
    ctx.fillStyle = 'rgba(30,20,10,0.7)';
    roundRect(ctx, x - 26, y - 78, 52, 8, 4);
    ctx.fill();
    ctx.fillStyle = '#e86a5a';
    roundRect(ctx, x - 24, y - 76, 48 * Math.max(0, enemy.hp / enemy.maxHp), 4, 2);
    ctx.fill();
  }
}

export function drawCollectible(ctx, item, time) {
  const bob = Math.sin(time * 2.6 + item.x * 0.01) * 5;
  const pulse = 0.5 + Math.sin(time * 3.4 + item.y * 0.01) * 0.18;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = item.kind === 'crystal' ? '#ffd98a' : '#c9b8ff';
  ctx.beginPath();
  ctx.arc(item.x, item.y - 18 + bob, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (item.kind === 'herb') {
    ctx.strokeStyle = '#7a5fc0';
    ctx.lineWidth = 4;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(item.x + i * 6, item.y);
      ctx.quadraticCurveTo(item.x + i * 8, item.y - 22 + bob, item.x + i * 11, item.y - 38 + bob);
      ctx.stroke();
      ctx.fillStyle = '#e8defc';
      ctx.beginPath();
      ctx.arc(item.x + i * 11, item.y - 40 + bob, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.moveTo(item.x, item.y - 52 + bob);
    ctx.lineTo(item.x + 16, item.y - 22 + bob);
    ctx.lineTo(item.x + 6, item.y + 2 + bob);
    ctx.lineTo(item.x - 8, item.y + 2 + bob);
    ctx.lineTo(item.x - 17, item.y - 24 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a8791f';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.moveTo(item.x, item.y - 52 + bob);
    ctx.lineTo(item.x + 2, item.y + 2 + bob);
    ctx.stroke();
  }
}

export function drawBeacon(ctx, beacon, time, night) {
  shadow(ctx, beacon.x, beacon.y + 14, 40, 13, 0.28);
  ctx.fillStyle = '#8d8271';
  ctx.beginPath();
  ctx.moveTo(beacon.x - 34, beacon.y + 16);
  ctx.lineTo(beacon.x - 20, beacon.y - 44);
  ctx.lineTo(beacon.x + 20, beacon.y - 44);
  ctx.lineTo(beacon.x + 34, beacon.y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5c5142';
  ctx.beginPath();
  ctx.ellipse(beacon.x, beacon.y - 46, 30, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  if (beacon.lit) {
    const flicker = Math.sin(time * 11 + beacon.x) * 5;
    const glow = ctx.createRadialGradient(beacon.x, beacon.y - 70, 4, beacon.x, beacon.y - 70, 150);
    glow.addColorStop(0, `rgba(255,190,90,${0.5 + night * 0.3})`);
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(beacon.x, beacon.y - 70, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f28c3c';
    ctx.beginPath();
    ctx.moveTo(beacon.x - 17, beacon.y - 46);
    ctx.quadraticCurveTo(beacon.x - 8, beacon.y - 92 - flicker, beacon.x, beacon.y - 112 - flicker);
    ctx.quadraticCurveTo(beacon.x + 10, beacon.y - 88, beacon.x + 17, beacon.y - 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(beacon.x - 8, beacon.y - 46);
    ctx.quadraticCurveTo(beacon.x, beacon.y - 82 - flicker, beacon.x + 8, beacon.y - 46);
    ctx.closePath();
    ctx.fill();
  }
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(30,20,10,0.75)';
  ctx.strokeText(beacon.name, beacon.x, beacon.y + 40);
  ctx.fillStyle = '#fff6dd';
  ctx.fillText(beacon.name, beacon.x, beacon.y + 40);
}

export function drawQuestMarker(ctx, x, y, time, label) {
  const bob = Math.sin(time * 3.2) * 7;
  ctx.save();
  ctx.translate(x, y - 118 + bob);
  ctx.fillStyle = PALETTE.gold;
  ctx.strokeStyle = '#7a5410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.lineTo(-15, -6);
  ctx.quadraticCurveTo(0, -18, 15, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5a3d10';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 4);
  ctx.restore();
  if (label) {
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(30,20,10,0.8)';
    ctx.strokeText(label, x, y - 142 + bob);
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(label, x, y - 142 + bob);
  }
}
