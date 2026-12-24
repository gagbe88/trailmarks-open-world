// A small painted copy of the whole world, built once per change of district colour and
// reused by the minimap, the full map and the passport. It is the same terrain data as
// the live view, only flattened: every tile becomes one small square of its district
// palette, water and roads are laid over it, and grey districts stay grey.

import { SURFACE, fbm } from '../world/terrainGrid.js';
import { mixHex, restored } from '../render/palette.js';

const SURFACE_FLAT = {
  [SURFACE.forest]: ['#2f6b3a', 0.42],
  [SURFACE.field]: ['#f0cf72', 0.24],
  [SURFACE.rock]: ['#8d8a84', 0.45],
  [SURFACE.sand]: ['#f0dfa8', 0.4],
  [SURFACE.snow]: ['#eef8ff', 0.62],
  [SURFACE.marsh]: ['#3f7f6a', 0.38],
  [SURFACE.road]: ['#8f8676', 0.55],
};

let cachedCanvas = null;
let cachedKey = '';

function signature(restorations) {
  return restorations.map((value) => Math.round(value * 100)).join(',');
}

export function buildWorldOverview(world, districts, restorations, width = 720) {
  const key = `${width}|${signature(restorations)}`;
  if (cachedCanvas !== null && cachedKey === key) return cachedCanvas;
  const height = Math.round((width * world.height) / world.width);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const cellW = width / world.cols;
  const cellH = height / world.rows;
  for (let row = 0; row < world.rows; row++) {
    for (let col = 0; col < world.cols; col++) {
      const index = row * world.cols + col;
      const districtIndex = world.district[index];
      const district = districts[districtIndex];
      const restoration = restorations[districtIndex] ?? 1;
      const x = col * world.tile + world.tile / 2;
      const y = row * world.tile + world.tile / 2;
      let colour;
      if (world.surface[index] === SURFACE.water) {
        colour = mixHex('#2f9fdc', '#1f78b8', fbm(x * 0.0018, y * 0.0018, 31) * 0.7);
      } else {
        colour = restored(district.ground[0], restoration);
        colour = mixHex(colour, district.ground[1], 0.3 * fbm(x * 0.0013, y * 0.0013, 5));
        const flat = SURFACE_FLAT[world.surface[index]];
        if (flat) colour = mixHex(colour, flat[0], flat[1] * (0.5 + restoration * 0.5));
      }
      ctx.fillStyle = colour;
      ctx.fillRect(col * cellW, row * cellH, cellW + 0.7, cellH + 0.7);
    }
  }
  cachedCanvas = canvas;
  cachedKey = key;
  return canvas;
}

export function fitTransform(world, x, y, width, height) {
  const scale = Math.min(width / world.width, height / world.height);
  const ox = x + (width - world.width * scale) / 2;
  const oy = y + (height - world.height * scale) / 2;
  return {
    scale,
    ox,
    oy,
    width: world.width * scale,
    height: world.height * scale,
    project(wx, wy) {
      return { x: ox + wx * scale, y: oy + wy * scale };
    },
  };
}
