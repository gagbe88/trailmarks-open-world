// The full map screen, opened with M or Tab. It shows all seven district colours and
// names, every one of the forty landmark icons with a label, the twenty four task pins
// with their state, the compass trail, the player, and a legend that counts the world.
// Labels are placed with a small collision search so the dense middle of the map stays
// readable, and district names take the first free gap near their own centre.

import { LANDMARKS } from '../data/landmarks.js';
import { TASKS, TASK_TYPES } from '../data/tasks.js';
import { VEHICLES } from '../data/vehicles.js';
import { buildWorldOverview, fitTransform } from './worldOverview.js';
import { drawTrailOnMap } from '../render/trailRenderer.js';
import { drawMapIcon } from '../render/landmarkRenderer.js';
import { font, panel, text } from './uiKit.js';
import { mixHex, restored, withAlpha } from '../render/palette.js';

function districtSwatch(ctx, x, y, size, colour, accent) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 3);
  ctx.fill();
  ctx.strokeStyle = withAlpha(accent, 0.9);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function overlaps(a, b) {
  return !(a.x + a.w < b.x || a.x > b.x + b.w || a.y + a.h < b.y || a.y > b.y + b.h);
}

function drawLabels(ctx, state, fit, placed) {
  ctx.save();
  ctx.font = font(8, 700);
  const bounds = { x: fit.ox + 2, y: fit.oy + 2, w: fit.width - 4, h: fit.height - 4 };
  const ordered = [...LANDMARKS].sort((a, b) => a.y - b.y);
  for (const landmark of ordered) {
    const p = fit.project(landmark.x, landmark.y);
    const colour = restored(landmark.beacon, state.restorations[state.districtIndexById.get(landmark.district)] ?? 1);
    ctx.fillStyle = 'rgba(6, 14, 20, 0.82)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    drawMapIcon(ctx, p.x, p.y, landmark.icon, colour, 8);
    const width = ctx.measureText(landmark.short).width + 7;
    const height = 11;
    const candidates = [
      { x: p.x + 8, y: p.y - 5.5, w: width, h: height },
      { x: p.x - 8 - width, y: p.y - 5.5, w: width, h: height },
      { x: p.x - width / 2, y: p.y - 19, w: width, h: height },
      { x: p.x - width / 2, y: p.y + 8, w: width, h: height },
      { x: p.x + 7, y: p.y - 17, w: width, h: height },
      { x: p.x - 7 - width, y: p.y - 17, w: width, h: height },
      { x: p.x + 7, y: p.y + 6, w: width, h: height },
      { x: p.x - 7 - width, y: p.y + 6, w: width, h: height },
    ];
    let spot = null;
    for (const candidate of candidates) {
      if (candidate.x < bounds.x || candidate.x + candidate.w > bounds.x + bounds.w) continue;
      if (candidate.y < bounds.y || candidate.y + candidate.h > bounds.y + bounds.h) continue;
      if (placed.some((rect) => overlaps(candidate, rect))) continue;
      spot = candidate;
      break;
    }
    if (spot === null) continue;
    placed.push(spot);
    ctx.fillStyle = 'rgba(6, 14, 20, 0.82)';
    ctx.beginPath();
    ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 2.5);
    ctx.fill();
    ctx.fillStyle = '#f4f8fa';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(landmark.short, spot.x + 3.5, spot.y + height / 2 + 0.5);
  }
  ctx.restore();
}

function drawDistrictNames(ctx, state, fit, placed) {
  ctx.save();
  ctx.font = font(12.5, 700);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let d = 0; d < state.districts.length; d++) {
    const district = state.districts[d];
    const centre = state.world.centroids[d];
    const base = fit.project(centre.x, centre.y);
    const label = district.name.toUpperCase();
    const width = ctx.measureText(label).width + 18;
    const height = 19;
    let spot = null;
    for (const offset of [0, -26, 26, -52, 52, -78, 78]) {
      const candidate = { x: base.x - width / 2, y: base.y - height / 2 + offset, w: width, h: height };
      if (candidate.x < fit.ox + 4 || candidate.x + candidate.w > fit.ox + fit.width - 4) continue;
      if (candidate.y < fit.oy + 4 || candidate.y + candidate.h > fit.oy + fit.height - 4) continue;
      if (placed.some((rect) => overlaps(candidate, rect))) continue;
      spot = candidate;
      break;
    }
    if (spot === null) spot = { x: base.x - width / 2, y: base.y - height / 2, w: width, h: height };
    placed.push(spot);
    ctx.fillStyle = 'rgba(6, 14, 18, 0.5)';
    ctx.beginPath();
    ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 5);
    ctx.fill();
    ctx.strokeStyle = withAlpha(restored(district.accent, state.restorations[d] ?? 1), 0.6);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = mixHex(restored(district.accent, state.restorations[d] ?? 1), '#ffffff', 0.32);
    ctx.fillText(label, spot.x + spot.w / 2, spot.y + spot.h / 2 + 0.5);
  }
  ctx.restore();
}

function drawTaskPins(ctx, state, fit) {
  ctx.save();
  for (let i = 0; i < TASKS.length; i++) {
    const task = TASKS[i];
    const target = state.landmarkById.get(task.target);
    const p = fit.project(target.x, target.y);
    const done = state.progress.completed.has(task.id);
    const active = i === state.activeTaskIndex;
    const type = TASK_TYPES[task.type];
    ctx.beginPath();
    ctx.arc(p.x, p.y, active ? 7 : 5.2, 0, Math.PI * 2);
    ctx.fillStyle = done ? 'rgba(120, 220, 140, 0.95)' : active ? '#ffd23f' : 'rgba(10, 20, 26, 0.92)';
    ctx.fill();
    ctx.strokeStyle = done ? '#eafff0' : active ? '#fff4c0' : withAlpha(type.colour, 0.95);
    ctx.lineWidth = active ? 2 : 1.1;
    ctx.stroke();
    ctx.fillStyle = done ? '#123a20' : active ? '#241c08' : withAlpha(type.colour, 0.95);
    ctx.font = font(active ? 8.5 : 7, 700);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(done ? '✓' : String(i + 1), p.x, p.y + 0.5);
  }
  ctx.restore();
}

function drawLegend(ctx, view, state, x, y, height) {
  const width = 268;
  panel(ctx, x, y, width, height, { fill: 'rgba(9, 17, 23, 0.94)', stroke: 'rgba(255, 255, 255, 0.22)', radius: 12 });
  text(ctx, 'LEGEND', x + 14, y + 24, { size: 12, colour: '#ffd23f' });
  let row = y + 46;
  for (const district of state.districts) {
    const index = state.districtIndexById.get(district.id);
    const restoration = state.restorations[index] ?? 0;
    districtSwatch(ctx, x + 14, row - 9, 13, restored(district.ground[0], restoration), district.accent);
    text(ctx, district.short, x + 34, row, { size: 10.5, colour: '#eef6f8' });
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.roundRect(x + 132, row - 7, 84, 6, 3);
    ctx.fill();
    ctx.fillStyle = restored(district.accent, restoration);
    ctx.beginPath();
    ctx.roundRect(x + 132, row - 7, Math.max(4, 84 * restoration), 6, 3);
    ctx.fill();
    text(ctx, `${Math.round(restoration * 100)}%`, x + width - 14, row, {
      size: 9.5,
      colour: 'rgba(238, 246, 248, 0.72)',
      align: 'right',
      weight: 600,
    });
    row += 21;
  }
  row += 8;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 14, row - 12);
  ctx.lineTo(x + width - 14, row - 12);
  ctx.stroke();
  const counts = [
    ['Districts', String(state.districts.length)],
    ['Landmarks', String(LANDMARKS.length)],
    ['Tasks', `${state.progress.completed.size}/${TASKS.length}`],
    ['Flags', `${state.progress.flags.size}/${state.flags.length}`],
    ['Rides', String(VEHICLES.length)],
  ];
  for (const [label, value] of counts) {
    text(ctx, label, x + 14, row, { size: 10.5, colour: 'rgba(238, 246, 248, 0.75)', weight: 600 });
    text(ctx, value, x + width - 14, row, { size: 11.5, colour: '#ffffff', align: 'right' });
    row += 19;
  }
  row += 6;
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(x + 20, row - 4, 4, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'task pin', x + 32, row, { size: 9.5, colour: 'rgba(238, 246, 248, 0.7)', weight: 600 });
  ctx.fillStyle = '#8fe8ff';
  ctx.beginPath();
  ctx.arc(x + 104, row - 4, 3, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'flag', x + 114, row, { size: 9.5, colour: 'rgba(238, 246, 248, 0.7)', weight: 600 });
  ctx.strokeStyle = '#ffe066';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 154, row - 4);
  ctx.lineTo(x + 178, row - 4);
  ctx.stroke();
  text(ctx, 'trail', x + 184, row, { size: 9.5, colour: 'rgba(238, 246, 248, 0.7)', weight: 600 });
  row += 24;
  text(ctx, 'Grey districts wake as their tasks are stamped.', x + 14, row, {
    size: 9,
    colour: 'rgba(238, 246, 248, 0.55)',
    weight: 600,
  });
}

export function drawFullMapScreen(ctx, view, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(5, 12, 16, 0.9)';
  ctx.fillRect(0, 0, view.W, view.H);
  const mapX = 24;
  const mapY = 58;
  const mapW = view.W - 320;
  const mapH = view.H - mapY - 26;
  const fit = fitTransform(state.world, mapX, mapY, mapW, mapH);
  const overview = buildWorldOverview(state.world, state.districts, state.restorations, 1440);
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#0b1a22';
  ctx.beginPath();
  ctx.roundRect(fit.ox - 6, fit.oy - 6, fit.width + 12, fit.height + 12, 12);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.roundRect(fit.ox - 4, fit.oy - 4, fit.width + 8, fit.height + 8, 10);
  ctx.clip();
  ctx.fillStyle = '#123a52';
  ctx.fillRect(fit.ox - 4, fit.oy - 4, fit.width + 8, fit.height + 8);
  ctx.drawImage(overview, fit.ox, fit.oy, fit.width, fit.height);
  if (state.route && state.route.points) {
    drawTrailOnMap(ctx, state.route.points, fit.project, { colour: '#ffe066', spacing: 10, width: 3, dot: 2 });
  }
  for (const flag of state.flags) {
    if (state.progress.flags.has(flag.id)) continue;
    const p = fit.project(flag.x, flag.y);
    ctx.fillStyle = 'rgba(160, 232, 255, 0.75)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  drawTaskPins(ctx, state, fit);
  const placed = [];
  drawLabels(ctx, state, fit, placed);
  drawDistrictNames(ctx, state, fit, placed);
  if (state.waypoint) {
    const p = fit.project(state.waypoint.x, state.waypoint.y);
    ctx.strokeStyle = '#8fe8ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  const pp = fit.project(state.player.x, state.player.y);
  ctx.save();
  ctx.translate(pp.x, pp.y);
  ctx.rotate(state.player.facing + Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#10222a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(6, 7);
  ctx.lineTo(0, 3.5);
  ctx.lineTo(-6, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  text(ctx, 'TRAILMARKS  WORLD MAP', 24, 38, { size: 24, colour: '#ffffff' });
  text(ctx, '7 districts, 40 landmarks, 24 tasks, 100 flags, 5 rides, one open world', 24, 54, {
    size: 11,
    colour: 'rgba(238, 246, 248, 0.7)',
    weight: 600,
  });
  drawLegend(ctx, view, state, view.W - 292, mapY, mapH);
  text(ctx, 'M OR TAB TO CLOSE', view.W / 2, view.H - 8, {
    size: 10,
    colour: 'rgba(238, 246, 248, 0.6)',
    align: 'center',
    weight: 600,
  });
  ctx.restore();
}
