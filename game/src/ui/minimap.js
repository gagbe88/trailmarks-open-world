// The minimap inset: about a quarter of the frame wide, with the district colours, every
// landmark as a dot, the compass trail, the task pin, the flags still out there, and a
// bright arrow for the player. It reads the same world overview canvas as the full map,
// so the small map and the big map can never disagree.

import { LANDMARKS } from '../data/landmarks.js';
import { buildWorldOverview, fitTransform } from './worldOverview.js';
import { drawTrailOnMap } from '../render/trailRenderer.js';
import { panel, text, font, chip } from './uiKit.js';
import { withAlpha } from '../render/palette.js';

export const MINIMAP_WIDTH = 320;
export const MINIMAP_HEIGHT = 204;

export function drawMinimap(ctx, view, state) {
  const width = MINIMAP_WIDTH * state.uiScale;
  const height = MINIMAP_HEIGHT * state.uiScale;
  const x = view.W - width - 16 * state.uiScale;
  const y = 14 * state.uiScale;
  const headerHeight = 22 * state.uiScale;
  panel(ctx, x, y, width, height, { fill: 'rgba(10, 20, 26, 0.9)', stroke: 'rgba(255, 255, 255, 0.22)', radius: 10 });
  text(ctx, 'TRAIL MAP', x + 10 * state.uiScale, y + 15 * state.uiScale, { size: 11 * state.uiScale, colour: '#ffd23f' });
  text(ctx, `${LANDMARKS.length} LANDMARKS`, x + width - 10 * state.uiScale, y + 15 * state.uiScale, {
    size: 10 * state.uiScale,
    colour: 'rgba(240, 248, 250, 0.7)',
    align: 'right',
    weight: 600,
  });
  const mapX = x + 6 * state.uiScale;
  const mapY = y + headerHeight + 2 * state.uiScale;
  const mapW = width - 12 * state.uiScale;
  const mapH = height - headerHeight - 8 * state.uiScale;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(mapX, mapY, mapW, mapH, 6 * state.uiScale);
  ctx.clip();
  const overview = buildWorldOverview(state.world, state.districts, state.restorations, 720);
  const fit = fitTransform(state.world, mapX, mapY, mapW, mapH);
  ctx.fillStyle = '#123a52';
  ctx.fillRect(mapX, mapY, mapW, mapH);
  ctx.drawImage(overview, fit.ox, fit.oy, fit.width, fit.height);
  for (const flag of state.flags) {
    if (state.progress.flags.has(flag.id)) continue;
    const p = fit.project(flag.x, flag.y);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
  }
  if (state.route && state.route.points) {
    drawTrailOnMap(ctx, state.route.points, fit.project, { colour: '#ffe066', spacing: 7, width: 2.2, dot: 1.5 });
  }
  for (const landmark of LANDMARKS) {
    const p = fit.project(landmark.x, landmark.y);
    const isTarget = state.task && state.task.targetLandmark.id === landmark.id;
    ctx.fillStyle = isTarget ? '#ffffff' : withAlpha(landmark.beacon, 0.92);
    ctx.beginPath();
    ctx.arc(p.x, p.y, isTarget ? 4 * state.uiScale : 2.3 * state.uiScale, 0, Math.PI * 2);
    ctx.fill();
    if (isTarget) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7 * state.uiScale, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (state.waypoint) {
    const p = fit.project(state.waypoint.x, state.waypoint.y);
    ctx.fillStyle = '#8fe8ff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3 * state.uiScale, 0, Math.PI * 2);
    ctx.fill();
  }
  const pp = fit.project(state.player.x, state.player.y);
  ctx.save();
  ctx.translate(pp.x, pp.y);
  const heading = Math.atan2(Math.sin(state.player.facing), Math.cos(state.player.facing));
  ctx.rotate(heading + Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1a2a32';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -7 * state.uiScale);
  ctx.lineTo(5 * state.uiScale, 6 * state.uiScale);
  ctx.lineTo(0, 3 * state.uiScale);
  ctx.lineTo(-5 * state.uiScale, 6 * state.uiScale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  chip(ctx, x + width - 30 * state.uiScale, mapY + 6 * state.uiScale, 22 * state.uiScale, 18 * state.uiScale, 'N', {
    fill: 'rgba(8, 16, 22, 0.85)',
    colour: '#ffd23f',
    size: 11 * state.uiScale,
    radius: 5,
  });
  ctx.save();
  ctx.font = font(9 * state.uiScale, 600);
  ctx.fillStyle = 'rgba(240, 248, 250, 0.65)';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText('M  FULL MAP', x + width - 8 * state.uiScale, y + height - 5 * state.uiScale);
  ctx.restore();
}
