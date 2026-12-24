// The heads up display, always on while the player rides: the task banner with its
// counter, text and distance in metres, the compass strip, the minimap inset, the flag
// and stamp counters, the ride nameplate with its speed, the enter prompt and the toast
// stack. Nothing here is a DOM overlay: every panel is drawn into the game canvas so a
// screenshot captures exactly what a player sees.

import { drawCompassStrip } from './compassStrip.js';
import { drawMinimap } from './minimap.js';
import { TASK_TYPES } from '../data/tasks.js';
import { chip, drawTaskSegments, font, panel, text, wrapLines } from './uiKit.js';
import { withAlpha } from '../render/palette.js';

function drawFlagIcon(ctx, x, y, scale, colour) {
  ctx.save();
  ctx.strokeStyle = '#f4ecd8';
  ctx.lineWidth = 1.8 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y + 8 * scale);
  ctx.lineTo(x, y - 9 * scale);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - 9 * scale);
  ctx.lineTo(x + 10 * scale, y - 6 * scale);
  ctx.lineTo(x, y - 2 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStampIcon(ctx, x, y, scale, colour) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.8 * scale;
  ctx.beginPath();
  ctx.arc(x, y, 6 * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 2.4 * scale, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.restore();
}

function drawMarkIcon(ctx, x, y, scale, colour) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - 7 * scale);
  ctx.lineTo(x + 6 * scale, y);
  ctx.lineTo(x, y + 7 * scale);
  ctx.lineTo(x - 6 * scale, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTaskBanner(ctx, view, state) {
  const s = state.uiScale;
  const x = 16 * s;
  const y = 14 * s;
  const width = 386 * s;
  const height = 108 * s;
  const task = state.task;
  if (!task) return;
  const type = TASK_TYPES[task.task.type];
  panel(ctx, x, y, width, height, {
    fill: 'rgba(10, 19, 25, 0.9)',
    stroke: withAlpha(type.colour, 0.55),
    accent: type.colour,
    lineWidth: 1.8,
  });
  chip(ctx, x + 12 * s, y + 10 * s, 108 * s, 24 * s, `TASK ${task.index + 1}/${state.tasks.length}`, {
    fill: '#ffd23f',
    colour: '#241c08',
    size: 12.5 * s,
  });
  chip(ctx, x + 128 * s, y + 10 * s, 76 * s, 24 * s, type.label, {
    fill: type.colour,
    colour: '#1b2024',
    size: 11.5 * s,
  });
  const distance = state.distanceMetres;
  text(ctx, distance >= 1000 ? `${(distance / 1000).toFixed(1)} km` : `${Math.round(distance)} m`, x + width - 12 * s, y + 30 * s, {
    size: 21 * s,
    colour: '#ffffff',
    align: 'right',
  });
  ctx.save();
  ctx.font = font(17 * s, 700);
  const lines = wrapLines(ctx, task.task.title, width - 26 * s);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const shown = lines.slice(0, 2);
  for (let i = 0; i < shown.length; i++) ctx.fillText(shown[i], x + 13 * s, y + (57 + i * 20) * s);
  ctx.restore();
  let subtitle = `${task.giverLandmark.short.toUpperCase()} TO ${task.targetLandmark.short.toUpperCase()}`;
  if (task.task.type === 'race' && task.stage === 'travel') {
    subtitle = `CHECKPOINT ${Math.min(task.checkpointIndex + 1, task.checkpoints.length)} OF ${task.checkpoints.length}`;
  } else if (task.stage === 'pickup') {
    subtitle = `PICK UP AT ${task.giverLandmark.short.toUpperCase()}`;
  }
  text(ctx, subtitle, x + 13 * s, y + 96 * s, { size: 10.5 * s, colour: withAlpha(type.colour, 0.95), weight: 600 });
  drawTaskSegments(ctx, x + 12 * s, y + height - 7 * s, width - 24 * s, 3.5 * s, state.tasks, state.progress.completed.size, task.index);
}

function drawCounters(ctx, view, state) {
  const s = state.uiScale;
  const y = view.H - 52 * s;
  const entries = [
    { label: 'FLAGS', value: `${state.progress.flags.size}/${state.flags.length}`, colour: '#8fe8ff', icon: 'flag' },
    { label: 'STAMPS', value: `${state.progress.completed.size}/${state.tasks.length}`, colour: '#ffd23f', icon: 'stamp' },
    { label: 'MARKS', value: `${state.progress.marks}`, colour: '#ffb060', icon: 'mark' },
  ];
  let x = 16 * s;
  for (const entry of entries) {
    const width = 136 * s;
    panel(ctx, x, y, width, 36 * s, { fill: 'rgba(10, 19, 25, 0.88)', stroke: 'rgba(255, 255, 255, 0.16)', radius: 8 });
    if (entry.icon === 'flag') drawFlagIcon(ctx, x + 18 * s, y + 18 * s, s, entry.colour);
    if (entry.icon === 'stamp') drawStampIcon(ctx, x + 18 * s, y + 18 * s, s, entry.colour);
    if (entry.icon === 'mark') drawMarkIcon(ctx, x + 18 * s, y + 18 * s, s, entry.colour);
    text(ctx, entry.label, x + 34 * s, y + 15 * s, { size: 9 * s, colour: 'rgba(240, 248, 250, 0.66)', weight: 600 });
    text(ctx, entry.value, x + 34 * s, y + 29 * s, { size: 14 * s, colour: '#ffffff' });
    x += width + 8 * s;
  }
}

function drawVehiclePanel(ctx, view, state) {
  const s = state.uiScale;
  const width = 288 * s;
  const height = 70 * s;
  const x = view.W - width - 16 * s;
  const y = view.H - height - 16 * s;
  const vehicle = state.vehicle;
  panel(ctx, x, y, width, height, {
    fill: 'rgba(10, 19, 25, 0.9)',
    stroke: vehicle ? withAlpha(vehicle.def.body, 0.8) : 'rgba(255, 255, 255, 0.16)',
    accent: vehicle ? vehicle.def.body : '#8fa8b8',
    lineWidth: 1.8,
  });
  if (vehicle) {
    text(ctx, vehicle.def.name.toUpperCase(), x + 14 * s, y + 20 * s, { size: 13 * s, colour: '#ffffff' });
    const kmh = Math.round(vehicle.speed * 0.22);
    text(ctx, `${kmh}`, x + width - 58 * s, y + 48 * s, { size: 30 * s, colour: '#ffd23f', align: 'right' });
    text(ctx, 'km/h', x + width - 14 * s, y + 46 * s, { size: 11 * s, colour: 'rgba(240, 248, 250, 0.7)', align: 'right', weight: 600 });
    const surface = state.vehicleSurface ?? 'road';
    text(ctx, `${surface.toUpperCase()}`, x + 14 * s, y + 38 * s, { size: 10 * s, colour: withAlpha(vehicle.def.body, 0.95), weight: 600 });
    const barWidth = 150 * s;
    const ratio = Math.min(1, Math.abs(vehicle.speed) / Math.max(1, vehicle.def.maxSpeed));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.roundRect(x + 14 * s, y + 46 * s, barWidth, 7 * s, 3.5 * s);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.roundRect(x + 14 * s, y + 46 * s, Math.max(6 * s, barWidth * ratio), 7 * s, 3.5 * s);
    ctx.fill();
    text(ctx, 'E  STEP OUT', x + 14 * s, y + 64 * s, { size: 9 * s, colour: 'rgba(240, 248, 250, 0.55)', weight: 600 });
  } else {
    text(ctx, 'ON FOOT', x + 14 * s, y + 22 * s, { size: 14 * s, colour: '#ffffff' });
    text(ctx, `${Math.round(state.playerSpeed * 0.22)} km/h`, x + width - 14 * s, y + 22 * s, {
      size: 15 * s,
      colour: '#ffd23f',
      align: 'right',
    });
    text(ctx, 'V  SUMMON RIDE', x + 14 * s, y + 44 * s, { size: 11 * s, colour: 'rgba(240, 248, 250, 0.7)', weight: 600 });
    text(ctx, 'E  ENTER A RIDE NEAR YOU', x + 14 * s, y + 60 * s, { size: 9 * s, colour: 'rgba(240, 248, 250, 0.5)', weight: 600 });
  }
}

function drawPrompt(ctx, view, state) {
  const s = state.uiScale;
  if (!state.nearVehicle || state.vehicle) return;
  const label = `E   ENTER ${state.nearVehicle.def.name.toUpperCase()}`;
  ctx.save();
  ctx.font = font(13 * s, 700);
  const width = ctx.measureText(label).width + 32 * s;
  const x = (view.W - width) / 2;
  const y = view.H - 118 * s;
  panel(ctx, x, y, width, 34 * s, { fill: 'rgba(10, 19, 25, 0.92)', stroke: withAlpha(state.nearVehicle.def.body, 0.9), radius: 17 });
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(x + 18 * s, y + 17 * s, 8 * s, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'E', x + 18 * s, y + 18 * s, { size: 11 * s, colour: '#241c08', align: 'center', baseline: 'middle' });
  text(ctx, label.slice(4), x + 32 * s, y + 18 * s, { size: 12 * s, colour: '#ffffff', baseline: 'middle' });
  ctx.restore();
}

function drawToasts(ctx, view, state) {
  const s = state.uiScale;
  let y = 56 * s;
  for (const toast of state.toasts) {
    const age = state.time - toast.born;
    if (age > toast.life) continue;
    const fade = Math.min(1, age * 4) * Math.min(1, (toast.life - age) * 2.2);
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    ctx.font = font(12.5 * s, 700);
    const width = ctx.measureText(toast.text).width + 34 * s;
    const x = (view.W - width) / 2;
    panel(ctx, x, y, width, 28 * s, { fill: 'rgba(12, 22, 28, 0.94)', stroke: withAlpha(toast.colour, 0.9), radius: 14 });
    ctx.fillStyle = toast.colour;
    ctx.beginPath();
    ctx.arc(x + 15 * s, y + 14 * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, toast.text, x + 25 * s, y + 15 * s, { size: 12 * s, colour: '#ffffff', baseline: 'middle' });
    ctx.restore();
    y += 33 * s;
  }
}

function drawControlHint(ctx, view, state) {
  const s = state.uiScale;
  const hints = 'M MAP    Q PASSPORT    E RIDE    V SUMMON    CLICK A WAYPOINT';
  text(ctx, hints, view.W / 2, view.H - 8 * s, {
    size: 9.5 * s,
    colour: 'rgba(240, 248, 250, 0.55)',
    align: 'center',
    weight: 600,
  });
}

export function drawHud(ctx, view, state) {
  drawTaskBanner(ctx, view, state);
  drawCompassStrip(ctx, view, state);
  drawMinimap(ctx, view, state);
  drawCounters(ctx, view, state);
  drawVehiclePanel(ctx, view, state);
  drawPrompt(ctx, view, state);
  drawToasts(ctx, view, state);
  drawControlHint(ctx, view, state);
}

export function drawStatusLine(ctx, view, state) {
  if (!state.statusMessage) return;
  text(ctx, state.statusMessage, view.W / 2, view.H - 70, {
    size: 12,
    colour: withAlpha('#ffffff', 0.8),
    align: 'center',
    weight: 600,
  });
}
