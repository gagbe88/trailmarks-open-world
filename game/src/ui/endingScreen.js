// The ending card, shown once the twenty fourth task is stamped. It counts what the trail
// gave back: every stamp, every flag, every mark and the time it took, with the full
// passport laid out underneath and the offer to keep exploring the world.

import { TASKS } from '../data/tasks.js';
import { LANDMARKS } from '../data/landmarks.js';
import { drawMapIcon } from '../render/landmarkRenderer.js';
import { panel, text } from './uiKit.js';
import { restored } from '../render/palette.js';

function formatClock(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  return `${minutes}m ${String(secs).padStart(2, '0')}s`;
}

export function drawEndingScreen(ctx, view, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(5, 12, 16, 0.9)';
  ctx.fillRect(0, 0, view.W, view.H);
  const glow = ctx.createRadialGradient(view.W / 2, view.H * 0.3, 20, view.W / 2, view.H * 0.3, view.W * 0.7);
  glow.addColorStop(0, 'rgba(255, 200, 70, 0.18)');
  glow.addColorStop(1, 'rgba(255, 200, 70, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, view.W, view.H);
  text(ctx, 'TRAIL COMPLETE', view.W / 2, 84, { size: 52, colour: '#ffffff', align: 'center' });
  text(ctx, 'Every landmark reached, every district back in colour, every stamp in the passport.', view.W / 2, 112, {
    size: 13,
    colour: 'rgba(238, 246, 248, 0.8)',
    align: 'center',
    weight: 600,
  });
  const cards = [
    { label: 'STAMPS', value: `${state.progress.completed.size}/${TASKS.length}`, colour: '#ffd23f' },
    { label: 'FLAGS', value: `${state.progress.flags.size}/100`, colour: '#8fe8ff' },
    { label: 'TRAIL MARKS', value: `${state.progress.marks}`, colour: '#ffb060' },
    { label: 'TRAIL TIME', value: formatClock(state.progress.playSeconds), colour: '#9fe8a8' },
  ];
  const cardWidth = 220;
  const totalWidth = cards.length * cardWidth + (cards.length - 1) * 14;
  let cx = (view.W - totalWidth) / 2;
  for (const card of cards) {
    panel(ctx, cx, 138, cardWidth, 76, { fill: 'rgba(9, 17, 23, 0.94)', stroke: 'rgba(255, 255, 255, 0.2)', radius: 10 });
    text(ctx, card.label, cx + 16, 160, { size: 10, colour: 'rgba(238, 246, 248, 0.7)', weight: 600 });
    text(ctx, card.value, cx + 16, 196, { size: 28, colour: card.colour });
    cx += cardWidth + 14;
  }
  const columns = 12;
  const cell = 34;
  const gridWidth = columns * cell;
  const startX = (view.W - gridWidth) / 2;
  for (let i = 0; i < TASKS.length; i++) {
    const task = TASKS[i];
    const target = state.landmarkById.get(task.target);
    const col = i % columns;
    const row = Math.floor(i / columns);
    const x = startX + col * cell;
    const y = 240 + row * 40;
    ctx.fillStyle = 'rgba(14, 26, 32, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x + 2, y, cell - 4, cell, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 232, 170, 0.7)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    const colour = restored(target.beacon, 1);
    drawMapIcon(ctx, x + cell / 2, y + cell / 2, target.icon, colour, 14);
  }
  text(ctx, 'PRESS ENTER TO KEEP EXPLORING   ·   N FOR A NEW TRAIL', view.W / 2, view.H - 22, {
    size: 14,
    colour: '#ffd23f',
    align: 'center',
  });
  ctx.restore();
}

export function landmarkCountLine() {
  return `${LANDMARKS.length} landmarks`;
}
