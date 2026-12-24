// Every landmark is a small piece of architecture with its own silhouette, drawn from
// the icon kind in the landmark table: a working windmill, a glass garden dome, a striped
// lighthouse, a market row, a quarry crane and so on. This file also owns the beacon
// columns that stand over each landmark and the nameplates that float above them, with
// the distance to the player in metres.

import { screenPoint } from '../world/camera.js';
import { mixHex, restored, shadeHex, withAlpha } from './palette.js';

const STONE = '#d8cdb8';
const STONE_DARK = '#a89a84';
const WOOD = '#8a5a34';
const WOOD_DARK = '#5f3f26';
const GLASS = 'rgba(200, 240, 255, 0.55)';

const STRUCTURE_HEIGHT = {
  mill: 96,
  garden: 62,
  depot: 68,
  arch: 96,
  tower: 118,
  camp: 54,
  lighthouse: 128,
  dock: 52,
  ruin: 76,
  market: 66,
  kiln: 88,
  quarry: 108,
  bridge: 62,
  statue: 98,
};

function ground(ctx, p, width) {
  ctx.fillStyle = 'rgba(24, 32, 28, 0.24)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 2, width, width * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
}

function stoneBase(ctx, p, s, accent) {
  ctx.fillStyle = STONE_DARK;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 34 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = STONE;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 3 * s, 31 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = withAlpha(accent, 0.65);
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 3 * s, 31 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawMill(ctx, p, s, palette, time) {
  stoneBase(ctx, p, s, palette.accent);
  ctx.fillStyle = STONE;
  ctx.beginPath();
  ctx.moveTo(p.x - 20 * s, p.y - 4 * s);
  ctx.lineTo(p.x - 15 * s, p.y - 62 * s);
  ctx.lineTo(p.x + 15 * s, p.y - 62 * s);
  ctx.lineTo(p.x + 20 * s, p.y - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = STONE_DARK;
  ctx.beginPath();
  ctx.moveTo(p.x + 4 * s, p.y - 4 * s);
  ctx.lineTo(p.x + 9 * s, p.y - 62 * s);
  ctx.lineTo(p.x + 15 * s, p.y - 62 * s);
  ctx.lineTo(p.x + 20 * s, p.y - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = WOOD;
  ctx.beginPath();
  ctx.moveTo(p.x - 19 * s, p.y - 62 * s);
  ctx.lineTo(p.x, p.y - 78 * s);
  ctx.lineTo(p.x + 19 * s, p.y - 62 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = WOOD_DARK;
  ctx.fillRect(p.x - 6 * s, p.y - 24 * s, 12 * s, 20 * s);
  const hub = { x: p.x, y: p.y - 64 * s };
  const angle = time * 0.8;
  ctx.strokeStyle = '#f4ecd8';
  ctx.lineWidth = 3 * s;
  for (let i = 0; i < 4; i++) {
    const a = angle + (i * Math.PI) / 2;
    const tipX = hub.x + Math.cos(a) * 34 * s;
    const tipY = hub.y + Math.sin(a) * 34 * s;
    ctx.beginPath();
    ctx.moveTo(hub.x, hub.y);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = 'rgba(250, 244, 224, 0.92)';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX + Math.cos(a + 0.5) * 12 * s, tipY + Math.sin(a + 0.5) * 12 * s);
    ctx.lineTo(tipX + Math.cos(a + 0.9) * 12 * s, tipY + Math.sin(a + 0.9) * 12 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.arc(hub.x, hub.y, 5 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawGarden(ctx, p, s, palette) {
  stoneBase(ctx, p, s, palette.accent);
  ctx.fillStyle = 'rgba(80, 130, 90, 0.5)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 4 * s, 34 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = GLASS;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 6 * s, 26 * s, 26 * s, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 250, 255, 0.9)';
  ctx.lineWidth = 2 * s;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(p.x + i * 9 * s, p.y - 6 * s);
    ctx.lineTo(p.x + i * 5 * s, p.y - 30 * s);
    ctx.stroke();
  }
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 6 * s, 26 * s, 26 * s, 0, Math.PI, 0);
  ctx.stroke();
  const flowers = ['#ff7f8f', '#ffd45f', '#9f7fff', '#ff9f4f'];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.fillStyle = flowers[i % flowers.length];
    ctx.beginPath();
    ctx.arc(p.x + Math.cos(angle) * 30 * s, p.y - 2 * s + Math.sin(angle) * 10 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDepot(ctx, p, s, palette) {
  stoneBase(ctx, p, s, palette.accent);
  for (const side of [-1, 1]) {
    const cx = p.x + side * 15 * s;
    ctx.fillStyle = mixHex(WOOD, '#d8b88a', 0.5);
    ctx.fillRect(cx - 13 * s, p.y - 34 * s, 26 * s, 32 * s);
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.moveTo(cx - 16 * s, p.y - 34 * s);
    ctx.quadraticCurveTo(cx, p.y - 50 * s, cx + 16 * s, p.y - 34 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(40, 30, 20, 0.5)';
    ctx.fillRect(cx - 5 * s, p.y - 22 * s, 10 * s, 20 * s);
  }
  ctx.fillStyle = WOOD;
  ctx.fillRect(p.x - 6 * s, p.y - 12 * s, 12 * s, 12 * s);
}

function drawArch(ctx, p, s, palette) {
  stoneBase(ctx, p, s, palette.accent);
  ctx.save();
  ctx.lineJoin = 'round';
  // steps
  ctx.fillStyle = STONE_DARK;
  ctx.fillRect(p.x - 34 * s, p.y - 8 * s, 68 * s, 8 * s);
  ctx.fillStyle = STONE;
  ctx.fillRect(p.x - 30 * s, p.y - 14 * s, 60 * s, 7 * s);
  // pillars
  for (const side of [-1, 1]) {
    const cx = p.x + side * 28 * s;
    ctx.fillStyle = STONE;
    ctx.strokeStyle = 'rgba(74, 62, 46, 0.55)';
    ctx.lineWidth = 1.6 * s;
    ctx.fillRect(cx - 8 * s, p.y - 80 * s, 16 * s, 68 * s);
    ctx.strokeRect(cx - 8 * s, p.y - 80 * s, 16 * s, 68 * s);
    ctx.fillStyle = 'rgba(120, 106, 84, 0.35)';
    ctx.fillRect(cx + 2 * s, p.y - 80 * s, 6 * s, 68 * s);
    ctx.strokeStyle = 'rgba(96, 82, 62, 0.4)';
    ctx.lineWidth = 1.1 * s;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 8 * s, p.y - (80 - i * 16) * s);
      ctx.lineTo(cx + 8 * s, p.y - (80 - i * 16) * s);
      ctx.stroke();
    }
    ctx.fillStyle = STONE;
    ctx.strokeStyle = 'rgba(74, 62, 46, 0.55)';
    ctx.lineWidth = 1.4 * s;
    ctx.fillRect(cx - 11 * s, p.y - 88 * s, 22 * s, 9 * s);
    ctx.strokeRect(cx - 11 * s, p.y - 88 * s, 22 * s, 9 * s);
  }
  // arch band
  ctx.strokeStyle = STONE;
  ctx.lineWidth = 13 * s;
  ctx.beginPath();
  ctx.arc(p.x, p.y - 80 * s, 28 * s, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(74, 62, 46, 0.4)';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.arc(p.x, p.y - 80 * s, 34.5 * s, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(p.x, p.y - 80 * s, 21.5 * s, Math.PI, 0);
  ctx.stroke();
  // keystone
  ctx.fillStyle = STONE;
  ctx.strokeStyle = 'rgba(74, 62, 46, 0.5)';
  ctx.lineWidth = 1.2 * s;
  ctx.fillRect(p.x - 5 * s, p.y - 116 * s, 10 * s, 12 * s);
  ctx.strokeRect(p.x - 5 * s, p.y - 116 * s, 10 * s, 12 * s);
  // banner
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.moveTo(p.x - 15 * s, p.y - 80 * s);
  ctx.lineTo(p.x + 15 * s, p.y - 80 * s);
  ctx.lineTo(p.x + 11 * s, p.y - 54 * s);
  ctx.lineTo(p.x, p.y - 48 * s);
  ctx.lineTo(p.x - 11 * s, p.y - 54 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillRect(p.x - 11 * s, p.y - 76 * s, 22 * s, 2.4 * s);
  // hanging lantern
  ctx.strokeStyle = 'rgba(60, 48, 34, 0.8)';
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 104 * s);
  ctx.lineTo(p.x, p.y - 96 * s);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 240, 170, 0.5)';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 90 * s, 10 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.roundRect(p.x - 4 * s, p.y - 96 * s, 8 * s, 12 * s, 2 * s);
  ctx.fill();
  ctx.fillStyle = '#fff4c0';
  ctx.fillRect(p.x - 2 * s, p.y - 94 * s, 4 * s, 8 * s);
  ctx.restore();
}

function drawTower(ctx, p, s, palette) {
  stoneBase(ctx, p, s, palette.accent);
  ctx.fillStyle = STONE;
  ctx.beginPath();
  ctx.moveTo(p.x - 18 * s, p.y - 2 * s);
  ctx.lineTo(p.x - 14 * s, p.y - 84 * s);
  ctx.lineTo(p.x + 14 * s, p.y - 84 * s);
  ctx.lineTo(p.x + 18 * s, p.y - 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = STONE_DARK;
  ctx.beginPath();
  ctx.moveTo(p.x + 5 * s, p.y - 2 * s);
  ctx.lineTo(p.x + 8 * s, p.y - 84 * s);
  ctx.lineTo(p.x + 14 * s, p.y - 84 * s);
  ctx.lineTo(p.x + 18 * s, p.y - 2 * s);
  ctx.closePath();
  ctx.fill();
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = STONE;
    ctx.fillRect(p.x + i * 7 * s - 3 * s, p.y - 92 * s, 6 * s, 9 * s);
  }
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.moveTo(p.x + 14 * s, p.y - 90 * s);
  ctx.lineTo(p.x + 14 * s, p.y - 116 * s);
  ctx.lineTo(p.x + 34 * s, p.y - 108 * s);
  ctx.lineTo(p.x + 14 * s, p.y - 100 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(40, 34, 28, 0.7)';
  ctx.fillRect(p.x - 5 * s, p.y - 30 * s, 10 * s, 26 * s);
  ctx.fillStyle = 'rgba(255, 240, 180, 0.85)';
  ctx.fillRect(p.x - 3 * s, p.y - 62 * s, 6 * s, 9 * s);
}

function drawCamp(ctx, p, s, palette, time) {
  ground(ctx, p, 30 * s);
  for (const side of [-1, 1]) {
    const cx = p.x + side * 16 * s;
    ctx.fillStyle = side < 0 ? '#e8dfc8' : palette.accent;
    ctx.beginPath();
    ctx.moveTo(cx, p.y - 40 * s);
    ctx.lineTo(cx - 20 * s, p.y);
    ctx.lineTo(cx + 20 * s, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(60, 48, 34, 0.5)';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(cx, p.y - 40 * s);
    ctx.lineTo(cx, p.y - 4 * s);
    ctx.stroke();
    ctx.fillStyle = 'rgba(40, 32, 24, 0.65)';
    ctx.beginPath();
    ctx.moveTo(cx, p.y - 14 * s);
    ctx.lineTo(cx - 6 * s, p.y);
    ctx.lineTo(cx + 6 * s, p.y);
    ctx.closePath();
    ctx.fill();
  }
  const flicker = 1 + Math.sin(time * 6) * 0.12;
  ctx.fillStyle = 'rgba(255, 170, 60, 0.85)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 4 * s, 7 * s * flicker, 9 * s * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 160, 0.9)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 4 * s, 3 * s * flicker, 5 * s * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLighthouse(ctx, p, s, palette, time) {
  stoneBase(ctx, p, s, palette.accent);
  ctx.fillStyle = '#f4f0e8';
  ctx.beginPath();
  ctx.moveTo(p.x - 16 * s, p.y - 4 * s);
  ctx.lineTo(p.x - 10 * s, p.y - 88 * s);
  ctx.lineTo(p.x + 10 * s, p.y - 88 * s);
  ctx.lineTo(p.x + 16 * s, p.y - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.accent;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(p.x - 15 * s + i * 1.5 * s, p.y - (10 + i * 26) * s);
    ctx.lineTo(p.x - 12 * s + i * 1.2 * s, p.y - (24 + i * 26) * s);
    ctx.lineTo(p.x + 12 * s - i * 1.2 * s, p.y - (24 + i * 26) * s);
    ctx.lineTo(p.x + 15 * s - i * 1.5 * s, p.y - (10 + i * 26) * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#3f4a52';
  ctx.fillRect(p.x - 13 * s, p.y - 96 * s, 26 * s, 9 * s);
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 104 * s, 9 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3f4a52';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.arc(p.x, p.y - 104 * s, 9 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#3f4a52';
  ctx.beginPath();
  ctx.moveTo(p.x - 13 * s, p.y - 112 * s);
  ctx.lineTo(p.x, p.y - 124 * s);
  ctx.lineTo(p.x + 13 * s, p.y - 112 * s);
  ctx.closePath();
  ctx.fill();
  const sweep = Math.sin(time * 0.9) * 0.9;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = withAlpha('#fff6c0', 0.22);
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 104 * s);
  ctx.lineTo(p.x + Math.cos(sweep - 0.16) * 120 * s, p.y - 104 * s + Math.sin(sweep - 0.16) * 40 * s);
  ctx.lineTo(p.x + Math.cos(sweep + 0.16) * 120 * s, p.y - 104 * s + Math.sin(sweep + 0.16) * 40 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDock(ctx, p, s, palette) {
  ctx.fillStyle = 'rgba(20, 30, 30, 0.2)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 4 * s, 42 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = mixHex(WOOD, '#c8a878', 0.4);
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(p.x - 40 * s + i * 16 * s, p.y - 10 * s, 13 * s, 12 * s);
  }
  ctx.fillStyle = WOOD_DARK;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(p.x - 34 * s + i * 20 * s, p.y + 2 * s, 4 * s, 10 * s);
  }
  ctx.fillStyle = palette.accent;
  ctx.fillRect(p.x + 24 * s, p.y - 46 * s, 4 * s, 40 * s);
  ctx.beginPath();
  ctx.moveTo(p.x + 28 * s, p.y - 44 * s);
  ctx.lineTo(p.x + 48 * s, p.y - 36 * s);
  ctx.lineTo(p.x + 28 * s, p.y - 28 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4f0e8';
  ctx.beginPath();
  ctx.moveTo(p.x - 30 * s, p.y - 2 * s);
  ctx.lineTo(p.x - 12 * s, p.y - 2 * s);
  ctx.lineTo(p.x - 16 * s, p.y + 8 * s);
  ctx.lineTo(p.x - 26 * s, p.y + 8 * s);
  ctx.closePath();
  ctx.fill();
}

function drawRuin(ctx, p, s, palette) {
  ground(ctx, p, 32 * s);
  const columns = [-22, -8, 8, 22];
  for (let i = 0; i < columns.length; i++) {
    const cx = p.x + columns[i] * s;
    const height = (i === 2 ? 34 : 52 + (i % 2) * 10) * s;
    ctx.fillStyle = i % 2 === 0 ? STONE : STONE_DARK;
    ctx.fillRect(cx - 5 * s, p.y - height, 10 * s, height);
    ctx.fillStyle = 'rgba(80, 140, 90, 0.55)';
    ctx.fillRect(cx - 5 * s, p.y - height, 10 * s, 7 * s);
  }
  ctx.fillStyle = STONE;
  ctx.save();
  ctx.translate(p.x - 16 * s, p.y - 54 * s);
  ctx.rotate(-0.16);
  ctx.fillRect(-20 * s, -6 * s, 40 * s, 9 * s);
  ctx.restore();
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.arc(p.x + 8 * s, p.y - 20 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawMarket(ctx, p, s, palette) {
  ground(ctx, p, 34 * s);
  const stripes = [palette.accent, '#f4ecd8'];
  for (let i = 0; i < 3; i++) {
    const cx = p.x + (i - 1) * 22 * s;
    const rise = i === 1 ? 8 * s : 0;
    ctx.fillStyle = WOOD;
    ctx.fillRect(cx - 2 * s, p.y - 36 * s - rise, 4 * s, 34 * s);
    for (let stripe = 0; stripe < 4; stripe++) {
      ctx.fillStyle = stripes[stripe % 2];
      ctx.beginPath();
      ctx.moveTo(cx - 14 * s + stripe * 7 * s, p.y - 40 * s - rise);
      ctx.lineTo(cx - 7 * s + stripe * 7 * s, p.y - 40 * s - rise);
      ctx.lineTo(cx - 10 * s + stripe * 7 * s, p.y - 26 * s - rise);
      ctx.lineTo(cx - 17 * s + stripe * 7 * s, p.y - 26 * s - rise);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = WOOD_DARK;
    ctx.fillRect(cx - 9 * s, p.y - 8 * s, 18 * s, 8 * s);
  }
}

function drawKiln(ctx, p, s, palette, time) {
  stoneBase(ctx, p, s, palette.accent);
  ctx.fillStyle = '#b06a4a';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 20 * s, 28 * s, 30 * s, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(p.x - 28 * s, p.y - 20 * s, 56 * s, 20 * s);
  ctx.fillStyle = '#8a4a34';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(p.x - 26 * s, p.y - (8 + i * 8) * s, 52 * s, 1.6 * s);
  }
  ctx.fillStyle = '#6a3a2a';
  ctx.fillRect(p.x + 14 * s, p.y - 58 * s, 12 * s, 38 * s);
  const glow = 0.5 + Math.sin(time * 3) * 0.15;
  ctx.fillStyle = withAlpha('#ffb040', glow);
  ctx.beginPath();
  ctx.ellipse(p.x - 4 * s, p.y - 6 * s, 9 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240, 240, 240, 0.28)';
  ctx.beginPath();
  ctx.arc(p.x + 20 * s, p.y - 66 * s, 9 * s, 0, Math.PI * 2);
  ctx.arc(p.x + 27 * s, p.y - 76 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawQuarry(ctx, p, s, palette) {
  ground(ctx, p, 34 * s);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(p.x - 4 * s, p.y - 92 * s, 8 * s, 90 * s);
  ctx.fillStyle = palette.accent;
  ctx.save();
  ctx.translate(p.x, p.y - 88 * s);
  ctx.rotate(0.28);
  ctx.fillRect(0, -4 * s, 54 * s, 7 * s);
  ctx.restore();
  ctx.strokeStyle = '#3f3a36';
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.moveTo(p.x + 48 * s, p.y - 74 * s);
  ctx.lineTo(p.x + 48 * s, p.y - 52 * s);
  ctx.stroke();
  ctx.fillStyle = '#3f3a36';
  ctx.beginPath();
  ctx.arc(p.x + 48 * s, p.y - 48 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = STONE_DARK;
  ctx.beginPath();
  ctx.moveTo(p.x - 36 * s, p.y);
  ctx.lineTo(p.x - 24 * s, p.y - 22 * s);
  ctx.lineTo(p.x - 8 * s, p.y - 14 * s);
  ctx.lineTo(p.x - 4 * s, p.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = STONE;
  ctx.beginPath();
  ctx.moveTo(p.x - 34 * s, p.y);
  ctx.lineTo(p.x - 25 * s, p.y - 17 * s);
  ctx.lineTo(p.x - 16 * s, p.y - 8 * s);
  ctx.lineTo(p.x - 12 * s, p.y);
  ctx.closePath();
  ctx.fill();
}

function drawBridge(ctx, p, s, palette) {
  ctx.fillStyle = 'rgba(30, 50, 60, 0.25)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 4 * s, 44 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = STONE_DARK;
  ctx.beginPath();
  ctx.moveTo(p.x - 44 * s, p.y);
  ctx.quadraticCurveTo(p.x, p.y - 54 * s, p.x + 44 * s, p.y);
  ctx.lineTo(p.x + 44 * s, p.y + 8 * s);
  ctx.lineTo(p.x - 44 * s, p.y + 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = STONE;
  ctx.beginPath();
  ctx.moveTo(p.x - 44 * s, p.y - 6 * s);
  ctx.quadraticCurveTo(p.x, p.y - 56 * s, p.x + 44 * s, p.y - 6 * s);
  ctx.lineTo(p.x + 44 * s, p.y);
  ctx.quadraticCurveTo(p.x, p.y - 48 * s, p.x - 44 * s, p.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(p.x - 44 * s, p.y - 22 * s);
  ctx.quadraticCurveTo(p.x, p.y - 66 * s, p.x + 44 * s, p.y - 22 * s);
  ctx.stroke();
  for (let i = -3; i <= 3; i++) {
    ctx.fillStyle = STONE;
    ctx.fillRect(p.x + i * 12 * s - 2 * s, p.y - 30 * s - Math.abs(i) * 3 * s, 4 * s, 14 * s);
  }
}

function drawStatue(ctx, p, s, palette) {
  stoneBase(ctx, p, s, palette.accent);
  ctx.fillStyle = STONE_DARK;
  ctx.fillRect(p.x - 16 * s, p.y - 30 * s, 32 * s, 26 * s);
  ctx.fillStyle = STONE;
  ctx.fillRect(p.x - 19 * s, p.y - 34 * s, 38 * s, 6 * s);
  ctx.fillStyle = '#c9bfa8';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 62 * s, 9 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9bfa8';
  ctx.beginPath();
  ctx.moveTo(p.x - 10 * s, p.y - 34 * s);
  ctx.lineTo(p.x - 6 * s, p.y - 58 * s);
  ctx.lineTo(p.x + 6 * s, p.y - 58 * s);
  ctx.lineTo(p.x + 10 * s, p.y - 34 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9bfa8';
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(p.x + 6 * s, p.y - 54 * s);
  ctx.lineTo(p.x + 22 * s, p.y - 76 * s);
  ctx.stroke();
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.arc(p.x + 24 * s, p.y - 80 * s, 5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.beginPath();
  ctx.arc(p.x - 26 * s, p.y - 40 * s, 3 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLandmarkStructure(ctx, view, landmark, palette, time) {
  const p = screenPoint(view, landmark.x, landmark.y);
  if (p.x < -160 || p.x > view.W + 160 || p.y < -220 || p.y > view.H + 140) return;
  const s = view.zoom * (landmark.icon === 'lighthouse' || landmark.icon === 'tower' ? 1.5 : 1.42);
  ctx.save();
  switch (landmark.icon) {
    case 'mill':
      drawMill(ctx, p, s, palette, time);
      break;
    case 'garden':
      drawGarden(ctx, p, s, palette);
      break;
    case 'depot':
      drawDepot(ctx, p, s, palette);
      break;
    case 'arch':
      drawArch(ctx, p, s, palette);
      break;
    case 'tower':
      drawTower(ctx, p, s, palette);
      break;
    case 'camp':
      drawCamp(ctx, p, s, palette, time);
      break;
    case 'lighthouse':
      drawLighthouse(ctx, p, s, palette, time);
      break;
    case 'dock':
      drawDock(ctx, p, s, palette);
      break;
    case 'ruin':
      drawRuin(ctx, p, s, palette);
      break;
    case 'market':
      drawMarket(ctx, p, s, palette);
      break;
    case 'kiln':
      drawKiln(ctx, p, s, palette, time);
      break;
    case 'quarry':
      drawQuarry(ctx, p, s, palette);
      break;
    case 'bridge':
      drawBridge(ctx, p, s, palette);
      break;
    case 'statue':
      drawStatue(ctx, p, s, palette);
      break;
    default:
      stoneBase(ctx, p, s, palette.accent);
      break;
  }
  ctx.restore();
}

export function drawBeacon(ctx, view, landmark, accent, active, time) {
  const p = screenPoint(view, landmark.x, landmark.y);
  if (p.x < -80 || p.x > view.W + 80 || p.y < -300 || p.y > view.H + 120) return;
  const height = (active ? 330 : 235) * view.zoom;
  const width = (active ? 52 : 34) * view.zoom;
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.2 + landmark.x * 0.01);
  ctx.save();
  const gradient = ctx.createLinearGradient(p.x, p.y, p.x, p.y - height);
  gradient.addColorStop(0, withAlpha(accent, active ? 0.85 : 0.62));
  gradient.addColorStop(0.45, withAlpha(accent, active ? 0.38 : 0.24));
  gradient.addColorStop(1, withAlpha(accent, 0));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(p.x - width * 0.5, p.y);
  ctx.lineTo(p.x - width * 0.2, p.y - height);
  ctx.lineTo(p.x + width * 0.2, p.y - height);
  ctx.lineTo(p.x + width * 0.5, p.y);
  ctx.closePath();
  ctx.fill();
  const core = ctx.createLinearGradient(p.x, p.y, p.x, p.y - height);
  core.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
  core.addColorStop(0.7, 'rgba(255, 255, 255, 0.16)');
  core.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = core;
  ctx.fillRect(p.x - 2.2 * view.zoom, p.y - height, 4.4 * view.zoom, height);
  ctx.globalCompositeOperation = 'lighter';
  const orb = ctx.createRadialGradient(p.x, p.y - height * 0.94, 1, p.x, p.y - height * 0.94, 15 * view.zoom);
  orb.addColorStop(0, withAlpha('#ffffff', 0.95));
  orb.addColorStop(0.35, withAlpha(accent, 0.75));
  orb.addColorStop(1, withAlpha(accent, 0));
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(p.x, p.y - height * 0.94, 15 * view.zoom, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = withAlpha(accent, active ? 0.95 : 0.6);
  ctx.lineWidth = 2.6 * view.zoom;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, (24 + pulse * 12) * view.zoom, (9 + pulse * 5) * view.zoom, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.55 - pulse * 0.3;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, (38 + pulse * 18) * view.zoom, (14 + pulse * 7) * view.zoom, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function structureHeightFor(landmark) {
  return (STRUCTURE_HEIGHT[landmark.icon] ?? 80) * 1.45;
}

function roundPlate(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawLandmarkNameplate(ctx, view, landmark, options) {
  const p = screenPoint(view, landmark.x, landmark.y);
  const active = options.active === true;
  const height = structureHeightFor(landmark) * view.zoom;
  const title = landmark.name;
  const subtitle = active ? 'TASK TARGET' : options.districtName ?? '';
  const distance = options.distanceMetres;
  ctx.save();
  ctx.font = `700 ${active ? 18 : 16}px "DejaVu Sans", system-ui, sans-serif`;
  const titleWidth = ctx.measureText(title).width;
  ctx.font = `600 ${active ? 11 : 10}px "DejaVu Sans", system-ui, sans-serif`;
  const subWidth = ctx.measureText(subtitle).width;
  ctx.font = `700 ${active ? 15 : 13}px "DejaVu Sans", system-ui, sans-serif`;
  const distText = distance === undefined ? '' : `${distance} m`;
  const distWidth = ctx.measureText(distText).width;
  const width = Math.max(titleWidth + 34, subWidth + 26, distWidth + 50) + 18;
  let x = p.x - width / 2;
  x = Math.max(8, Math.min(view.W - width - 8, x));
  let top = p.y - height - (active ? 44 : 30) * view.zoom;
  let below = false;
  if (top < 64) {
    top = p.y + 18 * view.zoom;
    below = true;
  }
  if (top + 48 > view.H - 8) top = view.H - 56;
  const avoid = options.avoid ?? [];
  const base = { x, y: top, w: width, h: 46 };
  const overlaps = (a, b) => !(a.x + a.w < b.x || a.x > b.x + b.w || a.y + a.h < b.y || a.y > b.y + b.h);
  let placed = null;
  for (const offset of [0, -54, 54, -108, 108]) {
    const candidate = { x: base.x, y: base.y + offset, w: base.w, h: base.h };
    if (candidate.y < 8 || candidate.y + candidate.h > view.H - 8) continue;
    if (avoid.some((rect) => overlaps(candidate, rect))) continue;
    placed = candidate;
    break;
  }
  if (placed === null) {
    if (avoid.some((rect) => overlaps(base, rect))) return null;
    placed = base;
  }
  top = placed.y;
  const accent = options.accent ?? landmark.beacon;
  roundPlate(ctx, x, top, width, 46, 9);
  ctx.fillStyle = active ? 'rgba(26, 18, 10, 0.94)' : 'rgba(12, 22, 30, 0.86)';
  ctx.fill();
  ctx.strokeStyle = withAlpha(accent, active ? 0.95 : 0.55);
  ctx.lineWidth = active ? 2.6 : 1.4;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.fillRect(x + 2, top + 2, 5, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${active ? 18 : 16}px "DejaVu Sans", system-ui, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, x + 15, top + 21);
  ctx.fillStyle = withAlpha(accent, 0.95);
  ctx.font = `600 ${active ? 11 : 10}px "DejaVu Sans", system-ui, sans-serif`;
  ctx.fillText(subtitle.toUpperCase(), x + 15, top + 36);
  if (distText) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${active ? 15 : 13}px "DejaVu Sans", system-ui, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(distText, x + width - 10, top + 35);
  }
  ctx.strokeStyle = withAlpha(accent, active ? 0.85 : 0.45);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (below) {
    ctx.moveTo(p.x, top);
    ctx.lineTo(p.x, p.y - 6);
  } else {
    ctx.moveTo(p.x, top + 46);
    ctx.lineTo(p.x, p.y - height + 4);
  }
  ctx.stroke();
  if (active) {
    ctx.fillStyle = accent;
    ctx.beginPath();
    if (below) {
      ctx.moveTo(p.x - 6, top);
      ctx.lineTo(p.x + 6, top);
      ctx.lineTo(p.x, top - 9);
    } else {
      ctx.moveTo(p.x - 6, top + 46);
      ctx.lineTo(p.x + 6, top + 46);
      ctx.lineTo(p.x, top + 55);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  avoid.push({ x, y: top, w: width, h: 46 });
  return { x, y: top, w: width, h: 46 };
}

export function drawMapIcon(ctx, x, y, icon, colour, size) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(1, size * 0.22);
  const s = size;
  switch (icon) {
    case 'mill':
      ctx.beginPath();
      ctx.moveTo(x - s * 0.5, y + s * 0.6);
      ctx.lineTo(x - s * 0.3, y - s * 0.5);
      ctx.lineTo(x + s * 0.3, y - s * 0.5);
      ctx.lineTo(x + s * 0.5, y + s * 0.6);
      ctx.closePath();
      ctx.fill();
      break;
    case 'lighthouse':
      ctx.beginPath();
      ctx.moveTo(x - s * 0.35, y + s * 0.6);
      ctx.lineTo(x - s * 0.2, y - s * 0.5);
      ctx.lineTo(x + s * 0.2, y - s * 0.5);
      ctx.lineTo(x + s * 0.35, y + s * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y - s * 0.7, s * 0.26, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'tower':
      ctx.fillRect(x - s * 0.26, y - s * 0.6, s * 0.52, s * 1.2);
      ctx.fillRect(x - s * 0.45, y - s * 0.7, s * 0.9, s * 0.2);
      break;
    case 'arch':
      ctx.beginPath();
      ctx.arc(x, y + s * 0.1, s * 0.5, Math.PI, 0);
      ctx.lineWidth = s * 0.3;
      ctx.stroke();
      break;
    case 'camp':
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.6);
      ctx.lineTo(x - s * 0.6, y + s * 0.5);
      ctx.lineTo(x + s * 0.6, y + s * 0.5);
      ctx.closePath();
      ctx.fill();
      break;
    case 'garden':
      ctx.beginPath();
      ctx.arc(x, y + s * 0.2, s * 0.5, Math.PI, 0);
      ctx.fill();
      break;
    case 'ruin':
      ctx.fillRect(x - s * 0.5, y - s * 0.4, s * 0.24, s);
      ctx.fillRect(x + s * 0.1, y - s * 0.2, s * 0.24, s * 0.8);
      break;
    case 'market':
      ctx.beginPath();
      ctx.moveTo(x - s * 0.6, y - s * 0.1);
      ctx.lineTo(x, y - s * 0.6);
      ctx.lineTo(x + s * 0.6, y - s * 0.1);
      ctx.closePath();
      ctx.fill();
      break;
    case 'dock':
      ctx.fillRect(x - s * 0.6, y, s * 1.2, s * 0.24);
      ctx.fillRect(x - s * 0.5, y - s * 0.5, s * 0.18, s * 0.6);
      break;
    case 'kiln':
      ctx.beginPath();
      ctx.arc(x, y + s * 0.3, s * 0.5, Math.PI, 0);
      ctx.fill();
      break;
    case 'quarry':
      ctx.beginPath();
      ctx.moveTo(x - s * 0.6, y + s * 0.5);
      ctx.lineTo(x, y - s * 0.6);
      ctx.lineTo(x + s * 0.2, y + s * 0.5);
      ctx.closePath();
      ctx.fill();
      break;
    case 'bridge':
      ctx.beginPath();
      ctx.arc(x, y + s * 0.3, s * 0.5, Math.PI, 0);
      ctx.lineWidth = s * 0.22;
      ctx.stroke();
      break;
    case 'statue':
      ctx.beginPath();
      ctx.arc(x, y - s * 0.3, s * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - s * 0.2, y - s * 0.1, s * 0.4, s * 0.7);
      break;
    case 'depot':
      ctx.fillRect(x - s * 0.55, y - s * 0.3, s * 1.1, s * 0.8);
      break;
    default:
      ctx.beginPath();
      ctx.arc(x, y, s * 0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
  ctx.restore();
}

export function landmarkGlow(landmark, palette) {
  return restored(mixHex(palette.accent, '#ffffff', 0.2), 1);
}

export function beaconShade(landmark) {
  return shadeHex(landmark.beacon, -0.2);
}
