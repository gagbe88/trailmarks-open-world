// The people and machines that stand on the ground: the trailmarker herself with her
// wide hat and long scarf, the five rides with their wheels, hulls and wings, the
// fourteen locals with one line each, and the hundred pennant flags. All of them are
// drawn standing up from their footprint so the oblique view reads as depth.

import { screenPoint } from '../world/camera.js';
import { mixHex, shadeHex, withAlpha } from './palette.js';

const SKIN = '#f2c9a0';
const SKIN_SHADE = '#d8a878';
const JACKET = '#1f8f9f';
const JACKET_DARK = '#146b78';
const SCARF = '#ffcf4d';
const HAT = '#c9772f';
const BOOT = '#4a3524';

function groundShadow(ctx, x, y, width, alpha = 0.28) {
  ctx.fillStyle = `rgba(18, 28, 26, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, width, width * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPlayer(ctx, view, player, time) {
  const p = screenPoint(view, player.x, player.y);
  const s = view.zoom * 1.32;
  const walking = player.moving ? 1 : 0;
  const swing = Math.sin(player.walkPhase) * 7 * walking;
  const bob = Math.abs(Math.sin(player.walkPhase)) * 2.2 * walking;
  const facingLeft = Math.cos(player.facing) < -0.05;
  ctx.save();
  ctx.fillStyle = 'rgba(255, 240, 170, 0.18)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 1, 30 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  groundShadow(ctx, p.x, p.y + 2 * s, 19 * s);
  ctx.translate(p.x, p.y - bob * s);
  if (facingLeft) ctx.scale(-1, 1);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(16, 30, 34, 0.55)';
  ctx.lineWidth = 2 * s;
  // legs
  ctx.fillStyle = '#2f4a5a';
  ctx.beginPath();
  ctx.roundRect(-9 * s, -20 * s + swing * 0.2 * s, 7 * s, 20 * s, 3 * s);
  ctx.roundRect(2 * s, -20 * s - swing * 0.2 * s, 7 * s, 20 * s, 3 * s);
  ctx.fill();
  ctx.fillStyle = BOOT;
  ctx.beginPath();
  ctx.roundRect(-10 * s, -4 * s + swing * 0.16 * s, 9 * s, 5 * s, 2 * s);
  ctx.roundRect(1 * s, -4 * s - swing * 0.16 * s, 9 * s, 5 * s, 2 * s);
  ctx.fill();
  // backpack
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.roundRect(-13 * s, -46 * s, 10 * s, 22 * s, 4 * s);
  ctx.fill();
  // torso
  ctx.fillStyle = JACKET;
  ctx.beginPath();
  ctx.roundRect(-11 * s, -48 * s, 22 * s, 28 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = JACKET_DARK;
  ctx.beginPath();
  ctx.roundRect(-11 * s, -26 * s, 22 * s, 6 * s, 2 * s);
  ctx.fill();
  ctx.fillStyle = '#f4f8f6';
  ctx.fillRect(-3 * s, -46 * s, 4 * s, 18 * s);
  // arms
  ctx.strokeStyle = JACKET_DARK;
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10 * s, -44 * s);
  ctx.lineTo(-14 * s - swing * 0.4 * s, -30 * s);
  ctx.moveTo(10 * s, -44 * s);
  ctx.lineTo(14 * s + swing * 0.4 * s, -30 * s);
  ctx.stroke();
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(-14 * s - swing * 0.4 * s, -29 * s, 3 * s, 0, Math.PI * 2);
  ctx.arc(14 * s + swing * 0.4 * s, -29 * s, 3 * s, 0, Math.PI * 2);
  ctx.fill();
  // scarf
  ctx.fillStyle = SCARF;
  ctx.beginPath();
  ctx.roundRect(-9 * s, -52 * s, 18 * s, 6 * s, 3 * s);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6 * s, -50 * s);
  ctx.quadraticCurveTo(-20 * s - swing * 0.6 * s, -48 * s, -26 * s - swing * 0.8 * s, -38 * s);
  ctx.lineTo(-20 * s, -36 * s);
  ctx.quadraticCurveTo(-14 * s, -44 * s, -6 * s, -45 * s);
  ctx.closePath();
  ctx.fill();
  // head
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(0, -60 * s, 10 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SKIN_SHADE;
  ctx.beginPath();
  ctx.arc(-2 * s, -58 * s, 8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(0, -60 * s, 8.6 * s, 0, Math.PI * 2);
  ctx.fill();
  // hat
  ctx.fillStyle = HAT;
  ctx.beginPath();
  ctx.ellipse(0, -67 * s, 18 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-8 * s, -78 * s, 16 * s, 11 * s, 4 * s);
  ctx.fill();
  ctx.fillStyle = shadeHex(HAT, -0.25);
  ctx.fillRect(-8 * s, -70 * s, 16 * s, 3 * s);
  // face marks
  ctx.fillStyle = '#2a2320';
  ctx.beginPath();
  ctx.arc(4 * s, -61 * s, 1.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function wheel(ctx, x, y, radius, spin) {
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a8a86';
  ctx.lineWidth = Math.max(1, radius * 0.22);
  ctx.beginPath();
  ctx.moveTo(x - radius * 0.7, y + Math.sin(spin) * radius * 0.2);
  ctx.lineTo(x + radius * 0.7, y - Math.sin(spin) * radius * 0.2);
  ctx.stroke();
}

export function drawVehicle(ctx, view, vehicle, time) {
  const p = screenPoint(view, vehicle.x, vehicle.y);
  const s = view.zoom * 1.22;
  const body = vehicle.def.body;
  const trim = vehicle.def.trim;
  const headingScreen = Math.atan2(Math.sin(vehicle.heading) * view.tilt, Math.cos(vehicle.heading));
  const spin = time * 6 + (vehicle.speed ?? 0) * 0.05;
  ctx.save();
  groundShadow(ctx, p.x, p.y + 3 * s, vehicle.def.width * 0.7 * s, 0.3);
  ctx.translate(p.x, p.y - 4 * s);
  ctx.rotate(headingScreen);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(14, 24, 28, 0.5)';
  ctx.lineWidth = 1.8 * s;
  const length = vehicle.def.length * s;
  const width = vehicle.def.width * s;
  switch (vehicle.def.kind) {
    case 'cart': {
      wheel(ctx, -length * 0.18, width * 0.42, 12 * s, spin);
      wheel(ctx, -length * 0.18, -width * 0.42, 12 * s, spin);
      wheel(ctx, length * 0.32, width * 0.36, 9 * s, spin);
      wheel(ctx, length * 0.32, -width * 0.36, 9 * s, spin);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.roundRect(-length * 0.42, -width * 0.42, length * 0.76, width * 0.84, 5 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = trim;
      ctx.fillRect(-length * 0.36, -width * 0.34, length * 0.6, 4 * s);
      ctx.fillStyle = '#c8a878';
      ctx.fillRect(-length * 0.42, -width * 0.18, length * 0.76, 3 * s);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(length * 0.4, -width * 0.28, 2.6 * s, 0, Math.PI * 2);
      ctx.arc(length * 0.4, width * 0.28, 2.6 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'truck': {
      wheel(ctx, -length * 0.3, width * 0.5, 8.5 * s, spin);
      wheel(ctx, -length * 0.3, -width * 0.5, 8.5 * s, spin);
      wheel(ctx, length * 0.16, width * 0.5, 8.5 * s, spin);
      wheel(ctx, length * 0.16, -width * 0.5, 8.5 * s, spin);
      wheel(ctx, length * 0.38, width * 0.5, 8 * s, spin);
      wheel(ctx, length * 0.38, -width * 0.5, 8 * s, spin);
      ctx.fillStyle = '#d8dde2';
      ctx.beginPath();
      ctx.roundRect(-length * 0.5, -width * 0.44, length * 0.68, width * 0.88, 4 * s);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(90, 104, 116, 0.5)';
      ctx.lineWidth = 1.2 * s;
      for (let i = 1; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-length * 0.5 + (length * 0.68 * i) / 5, -width * 0.4);
        ctx.lineTo(-length * 0.5 + (length * 0.68 * i) / 5, width * 0.4);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(14, 24, 28, 0.5)';
      ctx.lineWidth = 1.8 * s;
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.roundRect(length * 0.18, -width * 0.46, length * 0.34, width * 0.92, 6 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#bfe6ff';
      ctx.beginPath();
      ctx.roundRect(length * 0.28, -width * 0.34, length * 0.16, width * 0.68, 3 * s);
      ctx.fill();
      ctx.fillStyle = trim;
      ctx.fillRect(-length * 0.48, -width * 0.4, length * 0.2, width * 0.8);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(length * 0.53, -width * 0.3, 3.4 * s, 0, Math.PI * 2);
      ctx.arc(length * 0.53, width * 0.3, 3.4 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'boat': {
      ctx.fillStyle = '#2f7fbf';
      ctx.beginPath();
      ctx.moveTo(length * 0.54, 0);
      ctx.quadraticCurveTo(length * 0.1, -width * 0.56, -length * 0.5, -width * 0.34);
      ctx.lineTo(-length * 0.5, width * 0.34);
      ctx.quadraticCurveTo(length * 0.1, width * 0.56, length * 0.54, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(length * 0.34, 0);
      ctx.quadraticCurveTo(length * 0.04, -width * 0.36, -length * 0.36, -width * 0.2);
      ctx.lineTo(-length * 0.36, width * 0.2);
      ctx.quadraticCurveTo(length * 0.04, width * 0.36, length * 0.34, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8a5a34';
      ctx.fillRect(-length * 0.06, -2 * s, length * 0.1, 4 * s);
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.moveTo(-length * 0.02, -width * 0.3);
      ctx.quadraticCurveTo(length * 0.16, -width * 0.06, -length * 0.02, width * 0.3);
      ctx.lineTo(-length * 0.12, width * 0.16);
      ctx.quadraticCurveTo(-length * 0.04, 0, -length * 0.12, -width * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(240, 252, 255, 0.75)';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(-length * 0.52, -width * 0.3);
      ctx.quadraticCurveTo(-length * 0.7, 0, -length * 0.52, width * 0.3);
      ctx.stroke();
      break;
    }
    case 'glider': {
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.moveTo(length * 0.1, 0);
      ctx.lineTo(-length * 0.3, -width * 0.62);
      ctx.lineTo(-length * 0.5, -width * 0.58);
      ctx.lineTo(-length * 0.28, 0);
      ctx.lineTo(-length * 0.5, width * 0.58);
      ctx.lineTo(-length * 0.3, width * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(length * 0.06, 0, length * 0.34, width * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2f4a5a';
      ctx.beginPath();
      ctx.arc(length * 0.12, 0, width * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.moveTo(-length * 0.44, -width * 0.2);
      ctx.lineTo(-length * 0.44, width * 0.2);
      ctx.stroke();
      break;
    }
    case 'tractor': {
      wheel(ctx, -length * 0.28, width * 0.48, 16 * s, spin);
      wheel(ctx, -length * 0.28, -width * 0.48, 16 * s, spin);
      wheel(ctx, length * 0.34, width * 0.34, 9 * s, spin);
      wheel(ctx, length * 0.34, -width * 0.34, 9 * s, spin);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.roundRect(-length * 0.4, -width * 0.3, length * 0.5, width * 0.6, 5 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.roundRect(length * 0.06, -width * 0.34, length * 0.34, width * 0.68, 5 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#bfe6ff';
      ctx.beginPath();
      ctx.roundRect(length * 0.14, -width * 0.26, length * 0.18, width * 0.52, 3 * s);
      ctx.fill();
      ctx.fillStyle = trim;
      ctx.fillRect(length * 0.02, -width * 0.4, 3 * s, width * 0.8);
      ctx.fillRect(length * 0.12, -width * 0.42, 3 * s, 6 * s);
      break;
    }
    default:
      break;
  }
  ctx.restore();
  if (vehicle.driver) {
    ctx.fillStyle = '#f4f8f6';
    ctx.beginPath();
    ctx.arc(p.x, p.y - 30 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = SCARF;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 32 * s, 6 * s, Math.PI, 0);
    ctx.fill();
  }
}

export function drawNpc(ctx, view, npc, time, near) {
  const p = screenPoint(view, npc.x, npc.y);
  const s = view.zoom * 1.12;
  const bob = Math.sin(time * 2 + npc.x * 0.02) * 1.2;
  groundShadow(ctx, p.x, p.y, 10 * s, 0.22);
  ctx.save();
  ctx.translate(p.x, p.y - bob * s);
  ctx.fillStyle = '#2f3a44';
  ctx.beginPath();
  ctx.roundRect(-4 * s, -12 * s, 3.4 * s, 12 * s, 2 * s);
  ctx.roundRect(1 * s, -12 * s, 3.4 * s, 12 * s, 2 * s);
  ctx.fill();
  ctx.fillStyle = npc.shirt;
  ctx.beginPath();
  ctx.roundRect(-6.5 * s, -26 * s, 13 * s, 16 * s, 4 * s);
  ctx.fill();
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(0, -31 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1f';
  ctx.beginPath();
  ctx.arc(0, -33 * s, 6 * s, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  if (near) {
    ctx.save();
    ctx.font = '600 11px "DejaVu Sans", system-ui, sans-serif';
    const words = npc.line.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 168 && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    let width = 0;
    for (const item of lines) width = Math.max(width, ctx.measureText(item).width);
    width += 18;
    const height = lines.length * 14 + 20;
    const bx = Math.max(6, Math.min(view.W - width - 6, p.x - width / 2));
    const by = p.y - 58 * s - height;
    ctx.fillStyle = 'rgba(12, 22, 28, 0.9)';
    ctx.beginPath();
    ctx.roundRect(bx, by, width, height, 8);
    ctx.fill();
    ctx.strokeStyle = withAlpha(npc.shirt, 0.9);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = npc.shirt;
    ctx.beginPath();
    ctx.moveTo(p.x - 5, by + height);
    ctx.lineTo(p.x + 5, by + height);
    ctx.lineTo(p.x, by + height + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], bx + 9, by + 9 + i * 14);
    ctx.fillStyle = withAlpha(npc.shirt, 0.95);
    ctx.font = '700 9px "DejaVu Sans", system-ui, sans-serif';
    ctx.fillText(npc.name.toUpperCase(), bx + 9, by - 10);
    ctx.restore();
  }
}

export function drawFlag(ctx, view, flag, accent, time) {
  const p = screenPoint(view, flag.x, flag.y);
  const s = view.zoom * 1.12;
  groundShadow(ctx, p.x, p.y, 7 * s, 0.2);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.strokeStyle = '#5f4a32';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -26 * s);
  ctx.stroke();
  const wave = Math.sin(time * 3 + flag.x * 0.05) * 3 * s;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(0, -26 * s);
  ctx.quadraticCurveTo(9 * s, -24 * s + wave, 18 * s, -21 * s + wave);
  ctx.quadraticCurveTo(9 * s, -18 * s + wave, 0, -16 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 1.2 * s;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(0, -27 * s, 2.4 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSummonPuff(ctx, view, x, y, radius, alpha) {
  const p = screenPoint(view, x, y);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, radius * view.zoom, radius * view.zoom * view.tilt, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function playerColours() {
  return { jacket: JACKET, scarf: SCARF, hat: HAT, boot: BOOT, skin: SKIN };
}

export function flagShade(accent) {
  return mixHex(accent, '#ffffff', 0.2);
}
