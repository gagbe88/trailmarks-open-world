// The compass strip across the top of the screen. It slides with the player's heading,
// names the eight winds, prints the exact bearing, and shows a gold marker where the
// active task lies so the player can steer by it without opening the map.

import { panel, font, text } from './uiKit.js';
import { withAlpha } from '../render/palette.js';

const WINDS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function normalise(degrees) {
  let value = degrees % 360;
  if (value > 180) value -= 360;
  if (value < -180) value += 360;
  return value;
}

export function bearingOf(dx, dy) {
  return ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
}

export function drawCompassStrip(ctx, view, state) {
  const s = state.uiScale;
  const width = 430 * s;
  const height = 34 * s;
  const x = (view.W - width) / 2;
  const y = 14 * s;
  panel(ctx, x, y, width, height, { fill: 'rgba(10, 20, 26, 0.9)', stroke: 'rgba(255, 255, 255, 0.2)', radius: 8 });
  const centre = x + width / 2;
  const heading = bearingOf(Math.cos(state.player.facing), Math.sin(state.player.facing));
  const span = 100;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 8 * s, y, width - 16 * s, height);
  ctx.clip();
  for (let degrees = 0; degrees < 360; degrees += 10) {
    const relative = normalise(degrees - heading);
    if (Math.abs(relative) > span) continue;
    const tickX = centre + (relative / span) * (width / 2 - 12 * s);
    const major = degrees % 45 === 0;
    ctx.strokeStyle = major ? 'rgba(255, 255, 255, 0.75)' : 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = major ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(tickX, y + height - 9 * s);
    ctx.lineTo(tickX, y + height - (major ? 3 : 5) * s);
    ctx.stroke();
    if (major) {
      ctx.fillStyle = 'rgba(240, 248, 250, 0.92)';
      ctx.font = font(11 * s, 700);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(WINDS[degrees / 45], tickX, y + 11 * s);
    }
  }
  if (state.task && state.task.targetLandmark) {
    const dx = state.task.targetLandmark.x - state.player.x;
    const dy = state.task.targetLandmark.y - state.player.y;
    const bearing = bearingOf(dx, dy);
    const relative = normalise(bearing - heading);
    const clamped = Math.max(-span, Math.min(span, relative));
    const markerX = centre + (clamped / span) * (width / 2 - 12 * s);
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(markerX, y + height - 15 * s);
    ctx.lineTo(markerX - 5 * s, y + height - 23 * s);
    ctx.lineTo(markerX + 5 * s, y + height - 23 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(centre - 1, y + 2 * s, 2, height - 4 * s);
  const wind = WINDS[Math.round(heading / 45) % 8];
  text(ctx, `${wind} ${Math.round(heading).toString().padStart(3, '0')}°`, x + width + 10 * s, y + height / 2 + 1, {
    size: 12 * s,
    colour: withAlpha('#ffd23f', 0.95),
    align: 'left',
    baseline: 'middle',
  });
}
