// The trail passport, opened with Q: all twenty four tasks with their stamp state, the
// stamp grid itself, the flag and mark counters, and a district colour strip that shows
// which districts are still grey and which have woken up. The mini world map beside it
// repeats the same grey to colour story at a glance.

import { LANDMARKS } from '../data/landmarks.js';
import { TASKS, TASK_TYPES } from '../data/tasks.js';
import { buildWorldOverview, fitTransform } from './worldOverview.js';
import { drawMapIcon } from '../render/landmarkRenderer.js';
import { font, panel, text } from './uiKit.js';
import { mixHex, restored, withAlpha } from '../render/palette.js';

function drawStampCell(ctx, state, index, x, y, width, height) {
  const task = TASKS[index];
  const type = TASK_TYPES[task.type];
  const target = state.landmarkById.get(task.target);
  const giver = state.landmarkById.get(task.giver);
  const done = state.progress.completed.has(task.id);
  const active = index === state.activeTaskIndex && !done;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 7);
  ctx.fillStyle = done ? 'rgba(28, 46, 40, 0.95)' : active ? 'rgba(30, 28, 18, 0.95)' : 'rgba(14, 24, 30, 0.85)';
  ctx.fill();
  ctx.strokeStyle = done ? 'rgba(150, 232, 170, 0.75)' : active ? 'rgba(255, 210, 63, 0.8)' : 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = done || active ? 1.8 : 1;
  ctx.stroke();
  const colour = restored(target.beacon, state.restorations[state.districtIndexById.get(target.district)] ?? 1);
  ctx.fillStyle = 'rgba(8, 16, 22, 0.8)';
  ctx.beginPath();
  ctx.arc(x + 20, y + height / 2, 13, 0, Math.PI * 2);
  ctx.fill();
  drawMapIcon(ctx, x + 20, y + height / 2, target.icon, done ? colour : mixHex(colour, '#5a666e', 0.45), 13);
  text(ctx, `#${String(index + 1).padStart(2, '0')}`, x + 38, y + 16, {
    size: 8.5,
    colour: 'rgba(238, 246, 248, 0.55)',
    weight: 600,
  });
  ctx.save();
  ctx.font = font(9.5, 700);
  let title = task.title;
  while (ctx.measureText(title).width > width - 62 && title.length > 4) title = `${title.slice(0, -1)}`;
  if (title !== task.title) title = `${title.trimEnd()}…`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, x + 38, y + 29);
  ctx.restore();
  text(ctx, `${type.label}  ${giver.short.toUpperCase()}`, x + 38, y + 42, {
    size: 7.5,
    colour: withAlpha(type.colour, 0.9),
    weight: 600,
  });
  if (done) {
    ctx.save();
    ctx.translate(x + width - 15, y + 15);
    ctx.rotate(-0.28);
    ctx.strokeStyle = 'rgba(150, 232, 170, 0.95)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3.6, 0);
    ctx.lineTo(-1, 3.6);
    ctx.lineTo(4.4, -3.6);
    ctx.stroke();
    ctx.restore();
  } else if (active) {
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(x + width - 14, y + 13, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFlagCard(ctx, x, y, width, height, state) {
  panel(ctx, x, y, width, height, { fill: 'rgba(9, 17, 23, 0.94)', stroke: 'rgba(255, 255, 255, 0.2)', radius: 10 });
  text(ctx, 'FLAGS FOUND', x + 14, y + 20, { size: 10, colour: 'rgba(238, 246, 248, 0.7)', weight: 600 });
  text(ctx, `${state.progress.flags.size}`, x + 14, y + 52, { size: 28, colour: '#8fe8ff' });
  text(ctx, `/ ${state.flags.length}`, x + 14 + ctx.measureText(`${state.progress.flags.size}`).width + 34, y + 52, {
    size: 13,
    colour: 'rgba(238, 246, 248, 0.6)',
    weight: 600,
  });
  const barWidth = width - 28;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.roundRect(x + 14, y + height - 18, barWidth, 7, 3.5);
  ctx.fill();
  ctx.fillStyle = '#8fe8ff';
  ctx.beginPath();
  ctx.roundRect(x + 14, y + height - 18, Math.max(5, barWidth * (state.progress.flags.size / state.flags.length)), 7, 3.5);
  ctx.fill();
}

function drawMarkCard(ctx, x, y, width, height, state) {
  panel(ctx, x, y, width, height, { fill: 'rgba(9, 17, 23, 0.94)', stroke: 'rgba(255, 255, 255, 0.2)', radius: 10 });
  text(ctx, 'TRAIL MARKS', x + 14, y + 20, { size: 10, colour: 'rgba(238, 246, 248, 0.7)', weight: 600 });
  text(ctx, `${state.progress.marks}`, x + 14, y + 52, { size: 28, colour: '#ffb060' });
  text(ctx, `${state.progress.completed.size} of ${TASKS.length} stamped`, x + 14, y + height - 14, {
    size: 9.5,
    colour: 'rgba(238, 246, 248, 0.65)',
    weight: 600,
  });
}

function drawDistrictStrip(ctx, x, y, width, state) {
  panel(ctx, x, y, width, 206, { fill: 'rgba(9, 17, 23, 0.94)', stroke: 'rgba(255, 255, 255, 0.2)', radius: 10 });
  text(ctx, 'DISTRICT COLOUR', x + 14, y + 22, { size: 10.5, colour: '#ffd23f' });
  let row = y + 42;
  for (let d = 0; d < state.districts.length; d++) {
    const district = state.districts[d];
    const restoration = state.restorations[d] ?? 0;
    ctx.fillStyle = restored(district.ground[0], restoration);
    ctx.beginPath();
    ctx.roundRect(x + 14, row - 9, 14, 14, 3);
    ctx.fill();
    ctx.strokeStyle = withAlpha(district.accent, 0.8);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    text(ctx, district.short, x + 35, row + 1, { size: 10, colour: '#eef6f8', weight: 600 });
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.roundRect(x + 118, row - 7, width - 178, 7, 3.5);
    ctx.fill();
    ctx.fillStyle = restored(district.accent, restoration);
    ctx.beginPath();
    ctx.roundRect(x + 118, row - 7, Math.max(4, (width - 178) * restoration), 7, 3.5);
    ctx.fill();
    text(ctx, `${Math.round(restoration * 100)}%`, x + width - 14, row + 1, {
      size: 9.5,
      colour: 'rgba(238, 246, 248, 0.75)',
      align: 'right',
      weight: 600,
    });
    row += 23;
  }
  text(ctx, 'Grey districts wake as their tasks are stamped.', x + 14, y + 198, {
    size: 9,
    colour: 'rgba(238, 246, 248, 0.55)',
    weight: 600,
  });
}

function drawMiniWorld(ctx, x, y, width, height, state) {
  panel(ctx, x, y, width, height, { fill: 'rgba(9, 17, 23, 0.94)', stroke: 'rgba(255, 255, 255, 0.2)', radius: 10 });
  text(ctx, 'THE WORLD SO FAR', x + 12, y + 18, { size: 9.5, colour: '#ffd23f' });
  const fit = fitTransform(state.world, x + 10, y + 26, width - 20, height - 36);
  const overview = buildWorldOverview(state.world, state.districts, state.restorations, 720);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fit.ox, fit.oy, fit.width, fit.height, 6);
  ctx.clip();
  ctx.drawImage(overview, fit.ox, fit.oy, fit.width, fit.height);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(fit.ox, fit.oy, fit.width, fit.height);
}

export function drawPassportScreen(ctx, view, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(5, 12, 16, 0.93)';
  ctx.fillRect(0, 0, view.W, view.H);
  text(ctx, 'TRAIL PASSPORT', 24, 42, { size: 24, colour: '#ffffff' });
  text(ctx, `${state.progress.completed.size} of ${TASKS.length} stamps, ${state.progress.flags.size} of ${state.flags.length} flags, ${state.progress.marks} trail marks`, 24, 60, {
    size: 11,
    colour: 'rgba(238, 246, 248, 0.7)',
    weight: 600,
  });
  const columns = 4;
  const cellWidth = 154;
  const cellHeight = 56;
  const gap = 8;
  for (let i = 0; i < TASKS.length; i++) {
    const col = i % columns;
    const row = Math.floor(i / columns);
    drawStampCell(ctx, state, i, 24 + col * (cellWidth + gap), 78 + row * (cellHeight + gap), cellWidth, cellHeight);
  }
  const rightX = 24 + columns * (cellWidth + gap) + 12;
  const rightWidth = view.W - rightX - 24;
  drawFlagCard(ctx, rightX, 78, rightWidth / 2 - 6, 78, state);
  drawMarkCard(ctx, rightX + rightWidth / 2 + 6, 78, rightWidth / 2 - 6, 78, state);
  drawDistrictStrip(ctx, rightX, 166, rightWidth * 0.56, state);
  drawMiniWorld(ctx, rightX + rightWidth * 0.56 + 10, 166, rightWidth * 0.44 - 10, 206, state);
  text(ctx, 'Q OR ESC TO CLOSE', view.W / 2, view.H - 12, {
    size: 10,
    colour: 'rgba(238, 246, 248, 0.6)',
    align: 'center',
    weight: 600,
  });
  ctx.restore();
}

export function passportStampSummary(state) {
  const byDistrict = new Map();
  for (const landmark of LANDMARKS) {
    if (!byDistrict.has(landmark.district)) byDistrict.set(landmark.district, 0);
  }
  return byDistrict;
}
