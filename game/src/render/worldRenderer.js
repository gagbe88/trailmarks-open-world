// Draws the ground of the whole world. District tiles are sampled into a fine 32 unit
// grid and blended bilinearly, so seven saturated palettes meet in soft organic lines
// instead of a checkerboard. Water carries moving crests and a pale shore, roads carry a
// gravel shoulder and a dashed crown, stone bridges cross where a road meets water, and
// each district name lies wide and faint across its own land. Nothing here loads an
// image: every mark is drawn.

import { TILE, SURFACE, ROADS, hash2, fbm } from '../world/terrainGrid.js';
import { screenPoint, visibleWorld } from '../world/camera.js';
import { hexToRgb, mixHex, restored, shadeHex, withAlpha } from './palette.js';

const CELL = 32;

const SURFACE_TINT = {
  [SURFACE.grass]: ['#4f9f45', 0.12],
  [SURFACE.field]: ['#f0cf72', 0.3],
  [SURFACE.forest]: ['#2f7b3e', 0.42],
  [SURFACE.rock]: ['#8d8a84', 0.48],
  [SURFACE.sand]: ['#f2e2a8', 0.5],
  [SURFACE.snow]: ['#f2fbff', 0.66],
  [SURFACE.marsh]: ['#3f8f72', 0.38],
  [SURFACE.road]: ['#7a7264', 0.42],
};

const colourCache = { key: '', cols: 0, rows: 0, data: null };

function tileColourData(world, districts, restorations) {
  const key = restorations.map((value) => Math.round(value * 100)).join(',');
  if (colourCache.key === key && colourCache.cols === world.cols && colourCache.rows === world.rows) {
    return colourCache.data;
  }
  const data = new Float32Array(world.cols * world.rows * 3);
  for (let row = 0; row < world.rows; row++) {
    for (let col = 0; col < world.cols; col++) {
      const index = row * world.cols + col;
      const x = col * TILE + TILE / 2;
      const y = row * TILE + TILE / 2;
      let colour;
      if (world.surface[index] === SURFACE.water) {
        const depth = fbm(x * 0.0019, y * 0.0019, 31);
        colour = mixHex('#4cb8e8', '#1d74b4', depth * 0.85);
        let shore = false;
        if (col > 0 && world.surface[index - 1] !== SURFACE.water) shore = true;
        if (col < world.cols - 1 && world.surface[index + 1] !== SURFACE.water) shore = true;
        if (row > 0 && world.surface[index - world.cols] !== SURFACE.water) shore = true;
        if (row < world.rows - 1 && world.surface[index + world.cols] !== SURFACE.water) shore = true;
        if (shore) colour = mixHex(colour, '#9fe8fa', 0.42);
      } else {
        const districtIndex = world.district[index];
        const district = districts[districtIndex];
        const restoration = restorations[districtIndex] ?? 1;
        let base = restored(district.ground[0], restoration);
        const patch = fbm(x * 0.0013, y * 0.0013, 5);
        base = mixHex(base, district.ground[1], 0.38 * patch);
        const tint = SURFACE_TINT[world.surface[index]];
        if (tint) base = mixHex(base, tint[0], tint[1] * (0.6 + restoration * 0.4));
        if (world.baseWater[index] === 1) base = '#6a6258';
        const light = 0.95 + 0.1 * fbm(x * 0.0052, y * 0.0052, 9);
        colour = shadeHex(base, light - 1);
      }
      const rgb = hexToRgb(colour);
      data[index * 3] = rgb.r;
      data[index * 3 + 1] = rgb.g;
      data[index * 3 + 2] = rgb.b;
    }
  }
  colourCache.key = key;
  colourCache.cols = world.cols;
  colourCache.rows = world.rows;
  colourCache.data = data;
  return data;
}

function sampleColour(data, world, gx, gy) {
  const c0 = Math.max(0, Math.min(world.cols - 1, Math.floor(gx)));
  const r0 = Math.max(0, Math.min(world.rows - 1, Math.floor(gy)));
  const c1 = Math.min(world.cols - 1, c0 + 1);
  const r1 = Math.min(world.rows - 1, r0 + 1);
  const fx = Math.max(0, Math.min(1, gx - c0));
  const fy = Math.max(0, Math.min(1, gy - r0));
  const i00 = (r0 * world.cols + c0) * 3;
  const i10 = (r0 * world.cols + c1) * 3;
  const i01 = (r1 * world.cols + c0) * 3;
  const i11 = (r1 * world.cols + c1) * 3;
  const w00 = (1 - fx) * (1 - fy);
  const w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy;
  const w11 = fx * fy;
  return {
    r: data[i00] * w00 + data[i10] * w10 + data[i01] * w01 + data[i11] * w11,
    g: data[i00 + 1] * w00 + data[i10 + 1] * w10 + data[i01 + 1] * w01 + data[i11 + 1] * w11,
    b: data[i00 + 2] * w00 + data[i10 + 2] * w10 + data[i01 + 2] * w01 + data[i11 + 2] * w11,
  };
}

function drawCellTexture(ctx, view, world, col, row, surface) {
  const seed = col * 137 + row * 311;
  const roll = hash2(col, row, 23);
  if (roll > 0.62) return;
  const x = (col * CELL + hash2(col, row, 29) * CELL - view.cam.x) * view.zoom + view.W / 2;
  const y = (row * CELL + hash2(col, row, 37) * CELL - view.cam.y) * view.zoom * view.tilt + view.H / 2;
  ctx.lineWidth = 1.5;
  if (surface === SURFACE.grass || surface === SURFACE.marsh) {
    ctx.strokeStyle = surface === SURFACE.marsh ? 'rgba(190, 240, 215, 0.4)' : 'rgba(26, 92, 44, 0.28)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2, y - 5);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 3, y - 6);
    ctx.stroke();
  } else if (surface === SURFACE.field) {
    ctx.strokeStyle = 'rgba(120, 76, 26, 0.2)';
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y - 2);
    ctx.stroke();
  } else if (surface === SURFACE.forest) {
    ctx.fillStyle = 'rgba(18, 58, 30, 0.3)';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (surface === SURFACE.rock) {
    ctx.fillStyle = 'rgba(72, 66, 58, 0.3)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y - 3);
    ctx.lineTo(x + 7, y + 1);
    ctx.closePath();
    ctx.fill();
  } else if (surface === SURFACE.snow) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fillRect(x, y, 2, 2);
  } else if (surface === SURFACE.sand) {
    ctx.fillStyle = 'rgba(150, 108, 56, 0.26)';
    ctx.fillRect(x, y, 2.2, 2.2);
  }
}

export function drawTerrain(ctx, view, world, districts, restorations) {
  const data = tileColourData(world, districts, restorations);
  const rect = visibleWorld(view);
  const minCol = Math.max(0, Math.floor(rect.left / CELL) - 1);
  const maxCol = Math.min(Math.floor(world.width / CELL) - 1, Math.ceil(rect.right / CELL) + 1);
  const minRow = Math.max(0, Math.floor(rect.top / CELL) - 1);
  const maxRow = Math.min(Math.floor(world.height / CELL) - 1, Math.ceil(rect.bottom / CELL) + 1);
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      const cx = col * CELL + CELL / 2;
      const cy = row * CELL + CELL / 2;
      const colour = sampleColour(data, world, cx / TILE - 0.5, cy / TILE - 0.5);
      const x0 = Math.floor((col * CELL - view.cam.x) * view.zoom + view.W / 2);
      const y0 = Math.floor((row * CELL - view.cam.y) * view.zoom * view.tilt + view.H / 2);
      const w = Math.ceil(CELL * view.zoom) + 1;
      const h = Math.ceil(CELL * view.zoom * view.tilt) + 1;
      ctx.fillStyle = `rgb(${colour.r | 0}, ${colour.g | 0}, ${colour.b | 0})`;
      ctx.fillRect(x0, y0, w, h);
      const surface = world.surface[world.tileIndex(cx, cy)];
      if (surface === SURFACE.water) {
        if (hash2(col, row, 47) > 0.55) {
          const wave = Math.sin(view.time * 1.3 + col * 0.6 + row * 0.5);
          ctx.strokeStyle = 'rgba(226, 250, 255, 0.34)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          const wy = y0 + h * 0.55 + wave * 2.5;
          ctx.moveTo(x0 + w * 0.2, wy);
          ctx.quadraticCurveTo(x0 + w * 0.5, wy - 3.4, x0 + w * 0.8, wy);
          ctx.stroke();
        }
      } else {
        drawCellTexture(ctx, view, world, col, row, surface);
      }
    }
  }
  drawDistrictBorders(ctx, view, world, districts, restorations, rect);
  drawDistrictNames(ctx, view, world, districts, restorations);
}

function borderSegments(world) {
  if (world.borderSegments) return world.borderSegments;
  const segments = [];
  for (let row = 0; row < world.rows; row++) {
    for (let col = 0; col < world.cols; col++) {
      const index = row * world.cols + col;
      const here = world.district[index];
      if (col < world.cols - 1 && world.district[index + 1] !== here) {
        segments.push({ x1: (col + 1) * TILE, y1: row * TILE, x2: (col + 1) * TILE, y2: (row + 1) * TILE, district: here });
      }
      if (row < world.rows - 1 && world.district[index + world.cols] !== here) {
        segments.push({ x1: col * TILE, y1: (row + 1) * TILE, x2: (col + 1) * TILE, y2: (row + 1) * TILE, district: here });
      }
    }
  }
  world.borderSegments = segments;
  return segments;
}

function drawDistrictBorders(ctx, view, world, districts, restorations, rect) {
  const segments = borderSegments(world);
  ctx.save();
  ctx.lineCap = 'round';
  for (let d = 0; d < districts.length; d++) {
    const accent = restored(districts[d].accent, restorations[d] ?? 1);
    let drew = false;
    ctx.beginPath();
    for (const segment of segments) {
      if (segment.district !== d) continue;
      if (segment.x1 < rect.left - 80 || segment.x1 > rect.right + 80) continue;
      if (segment.y1 < rect.top - 80 || segment.y1 > rect.bottom + 80) continue;
      const a = screenPoint(view, segment.x1, segment.y1);
      const b = screenPoint(view, segment.x2, segment.y2);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      drew = true;
    }
    if (drew) {
      ctx.strokeStyle = withAlpha(accent, 0.22);
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.strokeStyle = withAlpha(accent, 0.4);
      ctx.lineWidth = 3.2;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawDistrictNames(ctx, view, world, districts, restorations) {
  const rect = visibleWorld(view);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let d = 0; d < districts.length; d++) {
    const centre = world.centroids[d];
    if (centre.x < rect.left - 260 || centre.x > rect.right + 260) continue;
    if (centre.y < rect.top - 180 || centre.y > rect.bottom + 180) continue;
    const p = screenPoint(view, centre.x, centre.y);
    if (p.y < 132 || p.y > view.H - 96) continue;
    if (p.x < 430 && p.y < 150) continue;
    if (p.x > view.W - 360 && p.y < 240) continue;
    const colour = restored(districts[d].accent, restorations[d] ?? 1);
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.font = '700 26px "DejaVu Sans", system-ui, sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(16, 26, 32, 0.4)';
    const label = districts[d].name.toUpperCase();
    ctx.strokeText(label, p.x, p.y);
    ctx.fillStyle = colour;
    ctx.fillText(label, p.x, p.y);
    ctx.restore();
  }
}

function bridgeSegments(world) {
  if (world.bridges) return world.bridges;
  const bridges = [];
  for (const road of ROADS) {
    let open = null;
    for (let i = 0; i < road.points.length - 1; i++) {
      const [ax, ay] = road.points[i];
      const [bx, by] = road.points[i + 1];
      const length = Math.hypot(bx - ax, by - ay);
      const steps = Math.max(1, Math.ceil(length / 26));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = ax + (bx - ax) * t;
        const y = ay + (by - ay) * t;
        const wet = world.baseWater[world.tileIndex(x, y)] === 1;
        if (wet && open === null) open = { x1: x, y1: y, x2: x, y2: y, width: road.width };
        if (wet && open !== null) {
          open.x2 = x;
          open.y2 = y;
        }
        if (!wet && open !== null) {
          if (Math.hypot(open.x2 - open.x1, open.y2 - open.y1) > 30) bridges.push(open);
          open = null;
        }
      }
    }
    if (open !== null && Math.hypot(open.x2 - open.x1, open.y2 - open.y1) > 30) bridges.push(open);
  }
  world.bridges = bridges;
  return bridges;
}

export function drawRoads(ctx, view, world) {
  const rect = visibleWorld(view);
  for (const road of ROADS) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, y] of road.points) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    if (maxX < rect.left - 100 || minX > rect.right + 100 || maxY < rect.top - 100 || minY > rect.bottom + 100) continue;
    const trace = () => {
      ctx.beginPath();
      const first = screenPoint(view, road.points[0][0], road.points[0][1]);
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < road.points.length; i++) {
        const p = screenPoint(view, road.points[i][0], road.points[i][1]);
        ctx.lineTo(p.x, p.y);
      }
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    trace();
    ctx.strokeStyle = 'rgba(74, 64, 52, 0.55)';
    ctx.lineWidth = road.width * view.zoom * 1.02;
    ctx.stroke();
    trace();
    ctx.strokeStyle = '#8f7f66';
    ctx.lineWidth = road.width * view.zoom * 0.78;
    ctx.stroke();
    trace();
    ctx.strokeStyle = '#a4917a';
    ctx.lineWidth = road.width * view.zoom * 0.5;
    ctx.stroke();
    trace();
    ctx.setLineDash([15 * view.zoom, 17 * view.zoom]);
    ctx.strokeStyle = 'rgba(255, 233, 168, 0.8)';
    ctx.lineWidth = 2.2 * view.zoom;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const bridge of bridgeSegments(world)) {
    const a = screenPoint(view, bridge.x1, bridge.y1);
    const b = screenPoint(view, bridge.x2, bridge.y2);
    if (Math.max(a.x, b.x) < -60 || Math.min(a.x, b.x) > view.W + 60) continue;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#a4977e';
    ctx.lineWidth = bridge.width * view.zoom * 1.8;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.strokeStyle = '#c6b79a';
    ctx.lineWidth = bridge.width * view.zoom * 1.4;
    ctx.stroke();
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const nx = Math.cos(angle + Math.PI / 2);
    const ny = Math.sin(angle + Math.PI / 2);
    const span = Math.hypot(b.x - a.x, b.y - a.y);
    const planks = Math.max(3, Math.floor(span / (10 * view.zoom)));
    ctx.strokeStyle = 'rgba(90, 74, 52, 0.45)';
    ctx.lineWidth = 1.6;
    for (let i = 1; i < planks; i++) {
      const t = i / planks;
      const cx = a.x + (b.x - a.x) * t;
      const cy = a.y + (b.y - a.y) * t;
      const half = (bridge.width * view.zoom * 0.5) * 1.1;
      ctx.beginPath();
      ctx.moveTo(cx - nx * half, cy - ny * half);
      ctx.lineTo(cx + nx * half, cy + ny * half);
      ctx.stroke();
    }
    ctx.strokeStyle = '#6f6250';
    ctx.lineWidth = 2.4;
    for (const side of [-1, 1]) {
      const half = (bridge.width * view.zoom * 0.5) * 1.16 * side;
      ctx.beginPath();
      ctx.moveTo(a.x + nx * half, a.y + ny * half);
      ctx.lineTo(b.x + nx * half, b.y + ny * half);
      ctx.stroke();
    }
  }
}

export function drawSkyGlow(ctx, view) {
  const gradient = ctx.createLinearGradient(0, 0, 0, view.H);
  gradient.addColorStop(0, 'rgba(255, 244, 196, 0.07)');
  gradient.addColorStop(0.45, 'rgba(255, 244, 196, 0.02)');
  gradient.addColorStop(1, 'rgba(24, 46, 66, 0.08)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, view.W, view.H);
}

export function drawSunPatch(ctx, view) {
  const gradient = ctx.createRadialGradient(view.W * 0.18, -view.H * 0.2, 10, view.W * 0.18, -view.H * 0.2, view.W * 0.9);
  gradient.addColorStop(0, 'rgba(255, 250, 210, 0.12)');
  gradient.addColorStop(1, 'rgba(255, 250, 210, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, view.W, view.H);
}

export function tintShade(hex, amount) {
  return shadeHex(hex, amount);
}
