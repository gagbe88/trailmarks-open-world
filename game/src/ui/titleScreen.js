// The title card. It sits over the live world, names the game, lists the literal counts
// the world holds, spells out the controls and waits for Enter. A saved trail offers
// Continue, and N starts a fresh passport.

import { DISTRICTS } from '../data/districts.js';
import { LANDMARKS } from '../data/landmarks.js';
import { TASKS } from '../data/tasks.js';
import { VEHICLES } from '../data/vehicles.js';
import { drawKeyHint, font, panel, text } from './uiKit.js';
import { restored, withAlpha } from '../render/palette.js';

export function drawTitleScreen(ctx, view, state) {
  const s = state.uiScale;
  ctx.save();
  const shade = ctx.createLinearGradient(0, 0, view.W * 0.82, view.H * 0.2);
  shade.addColorStop(0, 'rgba(6, 14, 18, 0.94)');
  shade.addColorStop(0.55, 'rgba(6, 14, 18, 0.7)');
  shade.addColorStop(1, 'rgba(6, 14, 18, 0.12)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, view.W, view.H);
  ctx.fillStyle = 'rgba(255, 210, 63, 0.9)';
  ctx.fillRect(64 * s, 92 * s, 96 * s, 5 * s);
  ctx.font = font(74 * s, 700);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(255, 190, 60, 0.45)';
  ctx.shadowBlur = 28;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('TRAILMARKS', 60 * s, 168 * s);
  ctx.shadowBlur = 0;
  text(ctx, `${LANDMARKS.length} LANDMARKS   ·   ${DISTRICTS.length} DISTRICTS   ·   ${TASKS.length} TASKS   ·   100 FLAGS   ·   ${VEHICLES.length} RIDES`, 64 * s, 200 * s, {
    size: 15 * s,
    colour: '#ffd23f',
    weight: 700,
  });
  text(ctx, 'One open world. Paint the trail, stamp the passport, bring the colour back.', 64 * s, 228 * s, {
    size: 14 * s,
    colour: 'rgba(240, 248, 250, 0.9)',
    weight: 600,
  });
  panel(ctx, 64 * s, 252 * s, 470 * s, 146 * s, { fill: 'rgba(8, 16, 21, 0.82)', stroke: 'rgba(255, 255, 255, 0.18)', radius: 10 });
  const rows = [
    ['WASD', 'walk or drive, arrows work too'],
    ['E', 'enter or leave a ride beside you'],
    ['V', 'summon your ride to your side'],
    ['CLICK', 'set a route waypoint on the ground'],
    ['M / TAB', 'open the full map of all seven districts'],
    ['Q', 'open the trail passport and stamps'],
  ];
  let y = 268 * s;
  for (const [key, label] of rows) {
    drawKeyHint(ctx, 80 * s, y, key, label, { colour: 'rgba(240, 248, 250, 0.86)' });
    y += 22 * s;
  }
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 3);
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS ENTER TO RIDE OUT', 64 * s, 432 * s, { size: 22 * s, colour: '#ffd23f' });
  ctx.restore();
  if (state.hasSave) {
    text(ctx, 'A saved trail waits. Enter continues it, N starts a new passport.', 64 * s, 454 * s, {
      size: 11 * s,
      colour: 'rgba(240, 248, 250, 0.7)',
      weight: 600,
    });
  }
  const panelX = view.W - 260 * s;
  const panelY = 92 * s;
  panel(ctx, panelX, panelY, 196 * s, 238 * s, { fill: 'rgba(8, 16, 21, 0.82)', stroke: 'rgba(255, 255, 255, 0.18)', radius: 10 });
  text(ctx, 'SEVEN DISTRICTS', panelX + 16 * s, panelY + 24 * s, { size: 10.5 * s, colour: '#ffd23f' });
  let rowY = panelY + 46 * s;
  for (const district of DISTRICTS) {
    ctx.fillStyle = restored(district.ground[0], 0.45);
    ctx.beginPath();
    ctx.roundRect(panelX + 16 * s, rowY - 11 * s, 15 * s, 15 * s, 3 * s);
    ctx.fill();
    ctx.strokeStyle = withAlpha(district.accent, 0.9);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    text(ctx, district.name, panelX + 40 * s, rowY + 1 * s, { size: 10.5 * s, colour: '#eef6f8', weight: 600 });
    rowY += 23 * s;
  }
  text(ctx, 'A grey district wakes', panelX + 16 * s, panelY + 206 * s, {
    size: 8.5 * s,
    colour: 'rgba(238, 246, 248, 0.6)',
    weight: 600,
  });
  text(ctx, 'as its tasks are stamped.', panelX + 16 * s, panelY + 218 * s, {
    size: 8.5 * s,
    colour: 'rgba(238, 246, 248, 0.6)',
    weight: 600,
  });
  ctx.restore();
}
