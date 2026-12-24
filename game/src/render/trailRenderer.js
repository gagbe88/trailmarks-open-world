// The compass trail: a thick line of bright dots painted on the ground from the player
// to the active task target, marching forward as you move. The same trail is mirrored on
// the minimap and the full map through drawTrailOnMap. Waypoint markers and the three
// race checkpoints share the file so every route mark in the game looks related.

import { screenPoint } from '../world/camera.js';
import { withAlpha } from './palette.js';

export function trailPoints(points, spacing) {
  const marks = [];
  if (points.length < 2) return marks;
  let carry = 0;
  marks.push({ x: points[0].x, y: points[0].y, along: 0 });
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const segment = Math.hypot(b.x - a.x, b.y - a.y);
    if (segment < 0.0001) continue;
    let travelled = spacing - carry;
    while (travelled <= segment) {
      const t = travelled / segment;
      marks.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, along: 0 });
      travelled += spacing;
    }
    carry = (carry + segment) % spacing;
  }
  return marks;
}

export function drawTrail(ctx, view, points, options = {}) {
  if (!points || points.length < 2) return;
  const spacing = options.spacing ?? 30;
  const phase = ((options.time ?? 0) * 70) % spacing;
  const marks = trailPoints(points, spacing);
  const colour = options.colour ?? '#ffd23f';
  const core = options.core ?? '#fff8c4';
  const radius = (options.radius ?? 7) * view.zoom;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < marks.length; i++) {
    const mark = marks[i];
    const offset = (i * spacing + phase) % spacing;
    const pulse = 0.72 + 0.28 * Math.sin((options.time ?? 0) * 4 + i * 0.6);
    const p = screenPoint(view, mark.x, mark.y);
    if (p.x < -30 || p.x > view.W + 30 || p.y < -30 || p.y > view.H + 30) continue;
    const scale = 0.82 + 0.18 * Math.sin((i * 0.9 + offset * 0.02) + (options.time ?? 0) * 2);
    ctx.fillStyle = withAlpha(colour, 0.22 * pulse);
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius * 2.1 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = withAlpha(colour, 0.9);
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = withAlpha(core, 0.95);
    ctx.beginPath();
    ctx.arc(p.x, p.y - radius * 0.1, radius * 0.52 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawTrailOnMap(ctx, points, project, options = {}) {
  if (!points || points.length < 2) return;
  const colour = options.colour ?? '#ffe066';
  const spacing = options.spacing ?? 9;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = withAlpha(colour, options.faint ? 0.35 : 0.5);
  ctx.lineWidth = options.width ?? 2.4;
  ctx.beginPath();
  const first = project(points[0].x, points[0].y);
  ctx.moveTo(first.x, first.y);
  for (let i = 1; i < points.length; i++) {
    const p = project(points[i].x, points[i].y);
    ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.fillStyle = colour;
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const segment = Math.hypot(b.x - a.x, b.y - a.y);
    let travelled = spacing - carry;
    while (travelled <= segment) {
      const t = travelled / segment;
      const p = project(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
      ctx.beginPath();
      ctx.arc(p.x, p.y, options.dot ?? 1.7, 0, Math.PI * 2);
      ctx.fill();
      travelled += spacing;
    }
    carry = (carry + segment) % spacing;
  }
  ctx.restore();
}

export function drawWaypointMarker(ctx, view, waypoint, time) {
  const p = screenPoint(view, waypoint.x, waypoint.y);
  const pulse = (Math.sin(time * 3) + 1) * 0.5;
  ctx.save();
  ctx.strokeStyle = withAlpha('#8fe8ff', 0.9);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 18 + pulse * 10, (18 + pulse * 10) * view.tilt, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8fe8ff';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 34);
  ctx.lineTo(p.x + 9, p.y - 22);
  ctx.lineTo(p.x + 3, p.y - 22);
  ctx.lineTo(p.x + 3, p.y - 6);
  ctx.lineTo(p.x - 3, p.y - 6);
  ctx.lineTo(p.x - 3, p.y - 22);
  ctx.lineTo(p.x - 9, p.y - 22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCheckpointRing(ctx, view, checkpoint, index, active, time) {
  const p = screenPoint(view, checkpoint.x, checkpoint.y);
  const pulse = (Math.sin(time * 3 + index) + 1) * 0.5;
  ctx.save();
  if (active) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255, 160, 90, 0.2)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 34 + pulse * 8, (34 + pulse * 8) * view.tilt, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = '#ff9f5a';
    ctx.lineWidth = 4;
  } else {
    ctx.strokeStyle = 'rgba(255, 159, 90, 0.55)';
    ctx.lineWidth = 2;
  }
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, 26, 26 * view.tilt, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = active ? '#ff9f5a' : 'rgba(255, 159, 90, 0.7)';
  ctx.font = '700 14px "DejaVu Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(index + 1), p.x, p.y);
  ctx.restore();
}

export function drawTaskPin(ctx, view, landmark, time) {
  const p = screenPoint(view, landmark.x, landmark.y);
  const bob = Math.sin(time * 2.4) * 4;
  ctx.save();
  ctx.fillStyle = '#ffd23f';
  ctx.strokeStyle = 'rgba(40, 30, 10, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y - 150 - bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2a2110';
  ctx.font = '700 15px "DejaVu Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', p.x, p.y - 149 - bob);
  ctx.restore();
}
