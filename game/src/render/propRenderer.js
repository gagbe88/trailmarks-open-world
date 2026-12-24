// Scatters the small life of the world: hay bales and wheat in Ambervale, crates and
// gulls on the harbour, pines and ferns in Verdant, vine rows on the terraces, pipes and
// coal in the foundry, lavender and beehives in Violet, ice and snow pines in Frostpine.
// Props are generated once per tile from a fixed hash, so the same tree stands in the
// same place every run, and only the visible tiles are ever built.

import { TILE, SURFACE, hash2 } from '../world/terrainGrid.js';
import { screenPoint, visibleWorld } from '../world/camera.js';
import { mixHex, restored } from './palette.js';

const THEME_KINDS = {
  meadow: ['tree-round', 'tree-round', 'hay', 'wheat', 'fence', 'bush'],
  harbour: ['crate', 'barrel', 'hut', 'gull', 'bush', 'crate'],
  forest: ['pine', 'pine', 'tree-round', 'fern', 'mushroom', 'bush'],
  terrace: ['vine', 'vine', 'stone', 'tree-round', 'bush', 'stone'],
  foundry: ['crate', 'pipe', 'coal', 'chimney', 'stone', 'barrel'],
  lavender: ['lavender', 'lavender', 'beehive', 'stone', 'bush', 'tree-round'],
  frost: ['snowpine', 'snowpine', 'ice', 'stone', 'snowpine', 'bush'],
};

const THEME_TONES = {
  meadow: ['#4f9f4a', '#2f7f3a', '#8a5a2f', '#c9553f', '#b8b0a0'],
  harbour: ['#3f9f7f', '#2f6fd0', '#9a6a3f', '#c8c8c0', '#e8eef2'],
  forest: ['#2f8f4f', '#1f6b3a', '#7a5a3f', '#4f7f5f', '#9aa08f'],
  terrace: ['#4f9f3f', '#b04f4f', '#8a5a2f', '#c0a090', '#e0b090'],
  foundry: ['#7f8f4f', '#8f5f3f', '#7a5a3f', '#8f8a84', '#3f3a36'],
  lavender: ['#6f5fa0', '#6f4f9f', '#7a5a3f', '#b0a8c0', '#d4b8ff'],
  frost: ['#4f8f9f', '#5f8faf', '#6a5a4f', '#c8e0e8', '#eaf8ff'],
};

const tileCache = new Map();

function propCountFor(surface, theme, seed) {
  const roll = hash2(seed, 11, 23);
  if (surface === SURFACE.forest) return 2 + (roll > 0.55 ? 1 : 0);
  if (surface === SURFACE.grass) return roll > 0.3 ? 1 : 0;
  if (surface === SURFACE.field) return roll > 0.34 ? 1 : 0;
  if (surface === SURFACE.snow) return roll > 0.42 ? 1 : 0;
  if (surface === SURFACE.rock) return roll > 0.46 ? 1 : 0;
  if (surface === SURFACE.sand) return roll > 0.78 ? 1 : 0;
  if (surface === SURFACE.marsh) return roll > 0.6 ? 1 : 0;
  return 0;
}

function propsForTile(world, districts, tileIndex) {
  const cached = tileCache.get(tileIndex);
  if (cached !== undefined) return cached;
  const col = tileIndex % world.cols;
  const row = (tileIndex / world.cols) | 0;
  const surface = world.surface[tileIndex];
  const district = districts[world.district[tileIndex]];
  const kinds = THEME_KINDS[district.propTheme] ?? THEME_KINDS.meadow;
  const props = [];
  if (surface !== SURFACE.water && surface !== SURFACE.road) {
    const count = propCountFor(surface, district.propTheme, col * 97 + row * 13);
    for (let i = 0; i < count; i++) {
      const pick = hash2(col * 31 + i, row * 57 + i, 43);
      const kind = kinds[Math.min(kinds.length - 1, Math.floor(pick * kinds.length))];
      const x = col * TILE + 10 + hash2(col + i, row, 61) * (TILE - 20);
      const y = row * TILE + 10 + hash2(col, row + i, 67) * (TILE - 20);
      props.push({
        kind,
        x,
        y,
        size: 0.78 + hash2(col + i * 3, row + i * 5, 73) * 0.5,
        tone: hash2(col + i, row + i, 79),
        district: world.district[tileIndex],
      });
    }
  }
  tileCache.set(tileIndex, props);
  return props;
}

export function collectProps(world, view, districts, maxProps = 460) {
  const rect = visibleWorld(view);
  const minCol = Math.max(0, Math.floor((rect.left - 80) / TILE));
  const maxCol = Math.min(world.cols - 1, Math.floor((rect.right + 80) / TILE));
  const minRow = Math.max(0, Math.floor((rect.top - 120) / TILE));
  const maxRow = Math.min(world.rows - 1, Math.floor((rect.bottom + 120) / TILE));
  const collected = [];
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      const props = propsForTile(world, districts, row * world.cols + col);
      for (let i = 0; i < props.length; i++) {
        collected.push(props[i]);
        if (collected.length >= maxProps) return collected;
      }
    }
  }
  return collected;
}

export function buildPropPalettes(districts, restorations) {
  return districts.map((district, index) => {
    const restoration = restorations[index] ?? 1;
    const tones = THEME_TONES[district.propTheme] ?? THEME_TONES.meadow;
    return {
      accent: restored(district.accent, restoration),
      ground: restored(district.ground[0], restoration),
      leaf: restored(tones[0], restoration),
      leafDark: restored(tones[1], restoration),
      wood: restored(tones[2], restoration),
      roof: restored(tones[3], restoration),
      stone: restored(tones[4], restoration),
      bright: restored(mixHex(tones[0], '#ffffff', 0.25), restoration),
    };
  });
}

function shadow(ctx, x, y, width) {
  ctx.fillStyle = 'rgba(20, 32, 26, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y, width, width * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawProp(ctx, view, prop, palettes, time) {
  const p = screenPoint(view, prop.x, prop.y);
  if (p.x < -80 || p.x > view.W + 80 || p.y < -140 || p.y > view.H + 80) return;
  const palette = palettes[prop.district];
  const s = prop.size * view.zoom;
  const sway = Math.sin(time * 1.6 + prop.x * 0.02) * 1.4 * s;
  shadow(ctx, p.x, p.y, 9 * s);
  switch (prop.kind) {
    case 'tree-round': {
      ctx.fillStyle = palette.wood;
      ctx.fillRect(p.x - 2 * s, p.y - 16 * s, 4 * s, 16 * s);
      ctx.fillStyle = palette.leafDark;
      ctx.beginPath();
      ctx.arc(p.x + sway * 0.4, p.y - 26 * s, 14 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.leaf;
      ctx.beginPath();
      ctx.arc(p.x - 4 * s + sway * 0.5, p.y - 31 * s, 10 * s, 0, Math.PI * 2);
      ctx.arc(p.x + 6 * s + sway * 0.5, p.y - 27 * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'pine':
    case 'snowpine': {
      ctx.fillStyle = palette.wood;
      ctx.fillRect(p.x - 2 * s, p.y - 14 * s, 4 * s, 14 * s);
      const layers = 3;
      for (let i = 0; i < layers; i++) {
        const width = (16 - i * 4) * s;
        const baseY = p.y - (14 + i * 9) * s;
        ctx.fillStyle = i === 0 ? palette.leafDark : palette.leaf;
        ctx.beginPath();
        ctx.moveTo(p.x + sway * 0.3, baseY - 20 * s);
        ctx.lineTo(p.x - width, baseY);
        ctx.lineTo(p.x + width, baseY);
        ctx.closePath();
        ctx.fill();
        if (prop.kind === 'snowpine') {
          ctx.fillStyle = 'rgba(248, 254, 255, 0.85)';
          ctx.beginPath();
          ctx.moveTo(p.x + sway * 0.3, baseY - 20 * s);
          ctx.lineTo(p.x - width * 0.62, baseY - 7 * s);
          ctx.lineTo(p.x + width * 0.62, baseY - 7 * s);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }
    case 'bush': {
      ctx.fillStyle = palette.leafDark;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 7 * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.leaf;
      ctx.beginPath();
      ctx.arc(p.x - 4 * s, p.y - 10 * s, 5 * s, 0, Math.PI * 2);
      ctx.arc(p.x + 4 * s, p.y - 8 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'hay': {
      ctx.fillStyle = mixHex(palette.roof, '#f2d06a', 0.55);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 8 * s, 13 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 80, 30, 0.45)';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(p.x - 8 * s, p.y - 12 * s);
      ctx.lineTo(p.x - 8 * s, p.y - 4 * s);
      ctx.moveTo(p.x + 2 * s, p.y - 15 * s);
      ctx.lineTo(p.x + 2 * s, p.y - 3 * s);
      ctx.stroke();
      break;
    }
    case 'wheat': {
      ctx.strokeStyle = mixHex(palette.roof, '#ffdf7a', 0.6);
      ctx.lineWidth = 1.8 * s;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(p.x + i * 3 * s, p.y);
        ctx.lineTo(p.x + i * 3 * s + sway, p.y - (12 + Math.abs(i)) * s);
        ctx.stroke();
      }
      break;
    }
    case 'fence': {
      ctx.strokeStyle = palette.wood;
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(p.x - 14 * s, p.y - 2 * s);
      ctx.lineTo(p.x - 14 * s, p.y - 12 * s);
      ctx.moveTo(p.x + 14 * s, p.y - 2 * s);
      ctx.lineTo(p.x + 14 * s, p.y - 12 * s);
      ctx.moveTo(p.x - 15 * s, p.y - 8 * s);
      ctx.lineTo(p.x + 15 * s, p.y - 8 * s);
      ctx.stroke();
      break;
    }
    case 'crate': {
      ctx.fillStyle = palette.wood;
      ctx.fillRect(p.x - 9 * s, p.y - 16 * s, 18 * s, 16 * s);
      ctx.strokeStyle = 'rgba(50, 34, 18, 0.5)';
      ctx.lineWidth = 1.6 * s;
      ctx.strokeRect(p.x - 9 * s, p.y - 16 * s, 18 * s, 16 * s);
      ctx.beginPath();
      ctx.moveTo(p.x - 9 * s, p.y - 16 * s);
      ctx.lineTo(p.x + 9 * s, p.y);
      ctx.moveTo(p.x + 9 * s, p.y - 16 * s);
      ctx.lineTo(p.x - 9 * s, p.y);
      ctx.stroke();
      break;
    }
    case 'barrel': {
      ctx.fillStyle = palette.roof;
      ctx.fillRect(p.x - 6 * s, p.y - 15 * s, 12 * s, 15 * s);
      ctx.fillStyle = 'rgba(40, 30, 20, 0.4)';
      ctx.fillRect(p.x - 6 * s, p.y - 11 * s, 12 * s, 2 * s);
      ctx.fillRect(p.x - 6 * s, p.y - 5 * s, 12 * s, 2 * s);
      break;
    }
    case 'hut': {
      ctx.fillStyle = palette.stone;
      ctx.fillRect(p.x - 13 * s, p.y - 18 * s, 26 * s, 18 * s);
      ctx.fillStyle = palette.roof;
      ctx.beginPath();
      ctx.moveTo(p.x - 17 * s, p.y - 18 * s);
      ctx.lineTo(p.x, p.y - 32 * s);
      ctx.lineTo(p.x + 17 * s, p.y - 18 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(30, 40, 50, 0.65)';
      ctx.fillRect(p.x - 4 * s, p.y - 12 * s, 8 * s, 12 * s);
      break;
    }
    case 'gull': {
      ctx.strokeStyle = '#f8fbff';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(p.x - 7 * s, p.y - 18 * s);
      ctx.quadraticCurveTo(p.x - 3 * s, p.y - 22 * s, p.x, p.y - 18 * s);
      ctx.quadraticCurveTo(p.x + 3 * s, p.y - 22 * s, p.x + 7 * s, p.y - 18 * s);
      ctx.stroke();
      break;
    }
    case 'vine': {
      ctx.strokeStyle = palette.wood;
      ctx.lineWidth = 2 * s;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(p.x + i * 11 * s, p.y);
        ctx.lineTo(p.x + i * 11 * s, p.y - 12 * s);
        ctx.stroke();
      }
      ctx.fillStyle = palette.leaf;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 15 * s, 17 * s, 6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.roof;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(p.x + i * 10 * s, p.y - 14 * s, 2.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'stone': {
      ctx.fillStyle = palette.stone;
      ctx.beginPath();
      ctx.moveTo(p.x - 12 * s, p.y);
      ctx.lineTo(p.x - 8 * s, p.y - 13 * s);
      ctx.lineTo(p.x + 5 * s, p.y - 16 * s);
      ctx.lineTo(p.x + 13 * s, p.y - 6 * s);
      ctx.lineTo(p.x + 9 * s, p.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.moveTo(p.x - 8 * s, p.y - 13 * s);
      ctx.lineTo(p.x + 5 * s, p.y - 16 * s);
      ctx.lineTo(p.x + 1 * s, p.y - 9 * s);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'pipe': {
      ctx.fillStyle = palette.roof;
      ctx.fillRect(p.x - 14 * s, p.y - 12 * s, 28 * s, 12 * s);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(p.x - 14 * s, p.y - 12 * s, 28 * s, 3 * s);
      ctx.fillStyle = '#3f3a36';
      ctx.beginPath();
      ctx.arc(p.x + 14 * s, p.y - 6 * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'coal': {
      ctx.fillStyle = '#2f2b28';
      ctx.beginPath();
      ctx.moveTo(p.x - 13 * s, p.y);
      ctx.lineTo(p.x - 5 * s, p.y - 12 * s);
      ctx.lineTo(p.x + 7 * s, p.y - 10 * s);
      ctx.lineTo(p.x + 13 * s, p.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(120, 140, 160, 0.4)';
      ctx.fillRect(p.x - 3 * s, p.y - 8 * s, 3 * s, 2 * s);
      break;
    }
    case 'chimney': {
      ctx.fillStyle = '#8a6a52';
      ctx.fillRect(p.x - 8 * s, p.y - 34 * s, 16 * s, 34 * s);
      ctx.fillStyle = '#6a4a3a';
      ctx.fillRect(p.x - 9 * s, p.y - 38 * s, 18 * s, 5 * s);
      ctx.fillStyle = 'rgba(230, 230, 230, 0.35)';
      ctx.beginPath();
      ctx.arc(p.x + 4 * s, p.y - 46 * s, 7 * s, 0, Math.PI * 2);
      ctx.arc(p.x + 10 * s, p.y - 54 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'lavender': {
      ctx.fillStyle = palette.leafDark;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 7 * s, 9 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = palette.roof;
      ctx.lineWidth = 2 * s;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(p.x + i * 3.4 * s, p.y - 6 * s);
        ctx.lineTo(p.x + i * 3.4 * s + sway, p.y - (16 + Math.abs(i)) * s);
        ctx.stroke();
      }
      break;
    }
    case 'beehive': {
      ctx.fillStyle = '#d8a85a';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 11 * s, 10 * s, 11 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 70, 30, 0.45)';
      ctx.lineWidth = 1.4 * s;
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(p.x - 9 * s, p.y - (4 + i * 4) * s);
        ctx.lineTo(p.x + 9 * s, p.y - (4 + i * 4) * s);
        ctx.stroke();
      }
      break;
    }
    case 'ice': {
      ctx.fillStyle = 'rgba(180, 232, 248, 0.9)';
      ctx.beginPath();
      ctx.moveTo(p.x - 10 * s, p.y);
      ctx.lineTo(p.x - 3 * s, p.y - 20 * s);
      ctx.lineTo(p.x + 3 * s, p.y - 10 * s);
      ctx.lineTo(p.x + 9 * s, p.y - 24 * s);
      ctx.lineTo(p.x + 12 * s, p.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(p.x - 3 * s, p.y - 20 * s);
      ctx.lineTo(p.x - 1 * s, p.y - 2 * s);
      ctx.stroke();
      break;
    }
    case 'fern': {
      ctx.strokeStyle = palette.leaf;
      ctx.lineWidth = 2 * s;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo(p.x + i * 6 * s, p.y - 10 * s, p.x + i * 10 * s, p.y - 16 * s);
        ctx.stroke();
      }
      break;
    }
    case 'mushroom': {
      ctx.fillStyle = '#f2ece0';
      ctx.fillRect(p.x - 2 * s, p.y - 9 * s, 4 * s, 9 * s);
      ctx.fillStyle = '#d0503f';
      ctx.beginPath();
      ctx.arc(p.x, p.y - 10 * s, 7 * s, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(p.x - 2 * s, p.y - 12 * s, 1.5 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default:
      break;
  }
}
