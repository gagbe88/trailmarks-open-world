// The land itself. One continuous world of 6400 by 4352 units, cut into 64 unit tiles,
// with a river, two lakes and a bay, a road network that joins every district, and a
// district border drawn by weighted nearest seed so the seven regions meet in organic
// lines rather than a grid. Every other module asks this one what is under a point:
// which district, which surface, whether it is water, and where the nearest dry land is.

export const TILE = 64;
export const WORLD_WIDTH = 6400;
export const WORLD_HEIGHT = 4352;
export const COLS = WORLD_WIDTH / TILE;
export const ROWS = WORLD_HEIGHT / TILE;

export const SURFACE = {
  water: 0,
  road: 1,
  grass: 2,
  field: 3,
  forest: 4,
  rock: 5,
  sand: 6,
  snow: 7,
  marsh: 8,
};

export const SURFACE_NAMES = ['water', 'road', 'grass', 'field', 'forest', 'rock', 'sand', 'snow', 'marsh'];

const SURFACE_BY_NAME = new Map(SURFACE_NAMES.map((name, index) => [name, index]));

export function surfaceName(code) {
  return SURFACE_NAMES[code] ?? 'grass';
}

export const RIVER = [
  [3950, -200],
  [3800, 500],
  [4000, 1100],
  [3700, 1700],
  [3500, 2200],
  [3300, 2800],
  [3000, 3400],
  [2850, 3900],
  [2700, 4550],
];

export const LAKES = [
  { x: 1400, y: 1550, rx: 380, ry: 250, name: 'Mirror Tarn' },
  { x: 4500, y: 3380, rx: 230, ry: 150, name: 'Glass Pond' },
];

export const COASTLINE = [
  [6400, 240],
  [5880, 380],
  [5700, 620],
  [5760, 900],
  [5660, 1180],
  [5720, 1500],
  [5860, 1800],
  [6120, 2050],
  [6400, 2180],
];

export const ROADS = [
  {
    id: 'amber-trunk',
    width: 38,
    points: [[760, 620], [1030, 880], [1450, 880], [1500, 1450], [1980, 1760], [2550, 2000], [3300, 1700]],
  },
  {
    id: 'cliff-coast',
    width: 38,
    points: [[3300, 1700], [2950, 1300], [3560, 980], [4300, 760], [4900, 700], [5350, 1150]],
  },
  {
    id: 'cliff-foundry',
    width: 38,
    points: [[3300, 1700], [3650, 2050], [4300, 2200], [4850, 2350], [5450, 2600]],
  },
  {
    id: 'foundry-frost',
    width: 36,
    points: [[4850, 2350], [4900, 3050], [4400, 3200], [3950, 3300], [3600, 3750], [3900, 4050], [4300, 4150]],
  },
  {
    id: 'verdant-trunk',
    width: 36,
    points: [[1500, 1450], [1850, 2150], [2100, 2400], [1600, 2750], [900, 2700]],
  },
  {
    id: 'verdant-violet',
    width: 36,
    points: [[1600, 2750], [1850, 2950], [2000, 3250], [1900, 3500], [1650, 3950]],
  },
  {
    id: 'violet-frost',
    width: 36,
    points: [[1900, 3500], [2800, 3550], [2650, 4100], [3400, 4120], [4000, 4020], [4700, 3900]],
  },
  {
    id: 'harbour-loop',
    width: 34,
    points: [[5350, 1150], [5150, 1500], [5550, 1750], [5400, 2100], [4850, 2350]],
  },
  {
    id: 'willow-link',
    width: 32,
    points: [[1850, 2150], [2550, 2000]],
  },
  {
    id: 'rosecliff-south',
    width: 32,
    points: [[3300, 1700], [2600, 2450], [2100, 2400]],
  },
];

export function hash2(x, y, seed) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 144665);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

export function valueNoise(x, y, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = smooth(x - x0);
  const fy = smooth(y - y0);
  const a = hash2(x0, y0, seed);
  const b = hash2(x0 + 1, y0, seed);
  const c = hash2(x0, y0 + 1, seed);
  const d = hash2(x0 + 1, y0 + 1, seed);
  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
}

export function fbm(x, y, seed, octaves = 3) {
  let total = 0;
  let amplitude = 0.5;
  let norm = 0;
  let scale = 1;
  for (let i = 0; i < octaves; i++) {
    total += valueNoise(x * scale, y * scale, seed + i * 17) * amplitude;
    norm += amplitude;
    amplitude *= 0.5;
    scale *= 2.07;
  }
  return total / norm;
}

function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  let t = len === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / len;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + dx * t;
  const cy = ay + dy * t;
  return Math.hypot(px - cx, py - cy);
}

export function distanceToPolyline(px, py, points) {
  let best = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const d = distanceToSegment(px, py, points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

function coastAt(y) {
  for (let i = 0; i < COASTLINE.length - 1; i++) {
    const a = COASTLINE[i];
    const b = COASTLINE[i + 1];
    if (y >= a[1] && y <= b[1]) {
      const t = (y - a[1]) / (b[1] - a[1] || 1);
      return a[0] + (b[0] - a[0]) * t;
    }
  }
  return COASTLINE[COASTLINE.length - 1][0];
}

export function isBaseWater(x, y) {
  const top = COASTLINE[0][1];
  const bottom = COASTLINE[COASTLINE.length - 1][1];
  if (y >= top && y <= bottom && x > coastAt(y)) return true;
  const riverWidth = 74 + 16 * Math.sin(y * 0.004);
  if (distanceToPolyline(x, y, RIVER) < riverWidth) return true;
  for (const lake of LAKES) {
    const dx = (x - lake.x) / lake.rx;
    const dy = (y - lake.y) / lake.ry;
    if (dx * dx + dy * dy < 1) return true;
  }
  return false;
}

function pickSurface(district, x, y) {
  const bias = district.surfaceBias;
  const keys = Object.keys(bias);
  const first = keys[0];
  const second = keys[1] ?? keys[0];
  const blend = fbm(x * 0.0034, y * 0.0034, 41);
  let name = blend < bias[first] ? first : second;
  const detail = fbm(x * 0.0071, y * 0.0071, 57);
  if (detail > 0.74) {
    if (district.id === 'verdant') name = 'forest';
    else if (district.id === 'rosecliff') name = 'rock';
    else if (district.id === 'ochre') name = 'rock';
    else if (district.id === 'frostpine') name = 'snow';
    else if (district.id === 'violet') name = 'field';
    else if (district.id === 'ambervale') name = 'field';
  }
  if (detail < 0.2 && (district.id === 'cobalt' || district.id === 'verdant' || district.id === 'violet')) {
    name = 'marsh';
  }
  return name;
}

export function createTerrainWorld(districts) {
  const district = new Uint8Array(COLS * ROWS);
  const surface = new Uint8Array(COLS * ROWS);
  const baseWater = new Uint8Array(COLS * ROWS);
  const shade = new Float32Array(COLS * ROWS);

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const index = row * COLS + col;
      const x = col * TILE + TILE / 2;
      const y = row * TILE + TILE / 2;
      let bestDistrict = 0;
      let bestScore = Infinity;
      for (let d = 0; d < districts.length; d++) {
        const seed = districts[d];
        const dx = x - seed.seedX;
        const dy = y - seed.seedY;
        const wobble = (fbm(x * 0.0011, y * 0.0011, 3) - 0.5) * 300;
        const score = Math.hypot(dx, dy) + wobble;
        if (score < bestScore) {
          bestScore = score;
          bestDistrict = d;
        }
      }
      district[index] = bestDistrict;
      baseWater[index] = isBaseWater(x, y) ? 1 : 0;
      shade[index] = hash2(col, row, 91);
    }
  }

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const index = row * COLS + col;
      const x = col * TILE + TILE / 2;
      const y = row * TILE + TILE / 2;
      if (baseWater[index] === 1) {
        surface[index] = SURFACE.water;
      } else {
        surface[index] = SURFACE_BY_NAME.get(pickSurface(districts[district[index]], x, y)) ?? SURFACE.grass;
      }
    }
  }

  // Shorelines turn to sand so every lake, river and bay has a readable edge.
  for (let row = 1; row < ROWS - 1; row++) {
    for (let col = 1; col < COLS - 1; col++) {
      const index = row * COLS + col;
      if (baseWater[index] === 1) continue;
      let nearWater = false;
      for (let oy = -1; oy <= 1 && !nearWater; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (baseWater[(row + oy) * COLS + (col + ox)] === 1) {
            nearWater = true;
            break;
          }
        }
      }
      if (nearWater && surface[index] !== SURFACE.rock) surface[index] = SURFACE.sand;
    }
  }

  // Roads are painted over the land, and a road over water becomes a bridge tile that
  // land vehicles may cross while the water still shows beneath its deck.
  const bridgeTiles = new Set();
  for (const road of ROADS) {
    const reach = road.width / 2 + 4;
    for (let i = 0; i < road.points.length - 1; i++) {
      const [ax, ay] = road.points[i];
      const [bx, by] = road.points[i + 1];
      const length = Math.hypot(bx - ax, by - ay);
      const steps = Math.max(1, Math.ceil(length / 18));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = ax + (bx - ax) * t;
        const py = ay + (by - ay) * t;
        const span = 34;
        const minCol = Math.max(0, Math.floor((px - span) / TILE));
        const maxCol = Math.min(COLS - 1, Math.floor((px + span) / TILE));
        const minRow = Math.max(0, Math.floor((py - span) / TILE));
        const maxRow = Math.min(ROWS - 1, Math.floor((py + span) / TILE));
        for (let row = minRow; row <= maxRow; row++) {
          for (let col = minCol; col <= maxCol; col++) {
            const index = row * COLS + col;
            const cx = col * TILE + TILE / 2;
            const cy = row * TILE + TILE / 2;
            // A bridge deck is carved wider than the drawn road so a diagonal crossing
            // still leaves a corridor that a four way walk can follow.
            const reachHere = baseWater[index] === 1 ? span : reach;
            if (Math.hypot(cx - px, cy - py) <= reachHere) {
              if (baseWater[index] === 1) bridgeTiles.add(index);
              surface[index] = SURFACE.road;
            }
          }
        }
      }
    }
  }

  const districtCounts = new Array(districts.length).fill(0);
  const centroidX = new Array(districts.length).fill(0);
  const centroidY = new Array(districts.length).fill(0);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const index = row * COLS + col;
      const d = district[index];
      districtCounts[d] += 1;
      centroidX[d] += col * TILE + TILE / 2;
      centroidY[d] += row * TILE + TILE / 2;
    }
  }
  const centroids = districts.map((_, d) => ({
    x: districtCounts[d] === 0 ? 0 : centroidX[d] / districtCounts[d],
    y: districtCounts[d] === 0 ? 0 : centroidY[d] / districtCounts[d],
  }));

  const tileIndex = (x, y) => {
    const col = Math.max(0, Math.min(COLS - 1, Math.floor(x / TILE)));
    const row = Math.max(0, Math.min(ROWS - 1, Math.floor(y / TILE)));
    return row * COLS + col;
  };

  const world = {
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    tile: TILE,
    cols: COLS,
    rows: ROWS,
    district,
    surface,
    baseWater,
    shade,
    bridgeTiles,
    centroids,
    districtCounts,
    tileIndex,
    districtIndexAt(x, y) {
      return district[tileIndex(x, y)];
    },
    districtAt(x, y) {
      return districts[district[tileIndex(x, y)]];
    },
    surfaceCodeAt(x, y) {
      return surface[tileIndex(x, y)];
    },
    surfaceAt(x, y) {
      return SURFACE_NAMES[surface[tileIndex(x, y)]] ?? 'grass';
    },
    isWater(x, y) {
      return surface[tileIndex(x, y)] === SURFACE.water;
    },
    isBridge(x, y) {
      return bridgeTiles.has(tileIndex(x, y));
    },
    inBounds(x, y) {
      return x >= 0 && y >= 0 && x < WORLD_WIDTH && y < WORLD_HEIGHT;
    },
    nearestLand(x, y, maxRadius = 900) {
      if (!world.isWater(x, y) && world.inBounds(x, y)) return { x, y };
      for (let radius = TILE; radius <= maxRadius; radius += TILE) {
        const steps = Math.max(8, Math.round((Math.PI * 2 * radius) / TILE));
        for (let i = 0; i < steps; i++) {
          const angle = (i / steps) * Math.PI * 2;
          const nx = x + Math.cos(angle) * radius;
          const ny = y + Math.sin(angle) * radius;
          if (world.inBounds(nx, ny) && !world.isWater(nx, ny)) return { x: nx, y: ny };
        }
      }
      return { x, y };
    },
    nearestWater(x, y, maxRadius = 900) {
      if (world.isWater(x, y)) return { x, y };
      for (let radius = TILE; radius <= maxRadius; radius += TILE) {
        const steps = Math.max(8, Math.round((Math.PI * 2 * radius) / TILE));
        for (let i = 0; i < steps; i++) {
          const angle = (i / steps) * Math.PI * 2;
          const nx = x + Math.cos(angle) * radius;
          const ny = y + Math.sin(angle) * radius;
          if (world.inBounds(nx, ny) && world.isWater(nx, ny)) return { x: nx, y: ny };
        }
      }
      return { x, y };
    },
  };
  return world;
}

export function isDrivableSurface(vehicle, surfaceNameValue) {
  return vehicle.allowed.includes(surfaceNameValue);
}
