// The compass trail planner. It walks the tile grid with A star, paying more for rough
// ground and nothing for water a land ride cannot cross, then smooths the result into a
// curving trail the renderer paints across the terrain and the maps mirror. When a
// target sits across water with no bridge it plans as far as it can and marks the last
// stretch as a tail, so the dotted line still points the way.

import { SURFACE, SURFACE_NAMES } from './terrainGrid.js';

export const METRES_PER_UNIT = 0.5;

const LAND_COST = {
  road: 0.72,
  grass: 1.0,
  field: 1.0,
  forest: 1.32,
  rock: 1.45,
  sand: 1.08,
  snow: 1.2,
  marsh: 1.75,
  water: Infinity,
};

const WATER_COST = {
  water: 1.0,
  marsh: 1.5,
  road: Infinity,
  grass: Infinity,
  field: Infinity,
  forest: Infinity,
  rock: Infinity,
  sand: Infinity,
  snow: Infinity,
};

function costTable(mode) {
  return mode === 'water' ? WATER_COST : LAND_COST;
}

function passable(table, surfaceCode) {
  const name = SURFACE_NAMES[surfaceCode] ?? 'grass';
  return Number.isFinite(table[name]);
}

class NodeHeap {
  constructor() {
    this.nodes = [];
    this.scores = [];
  }

  get size() {
    return this.nodes.length;
  }

  push(node, score) {
    this.nodes.push(node);
    this.scores.push(score);
    let i = this.nodes.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.scores[parent] <= this.scores[i]) break;
      this.swap(parent, i);
      i = parent;
    }
  }

  pop() {
    const top = this.nodes[0];
    const lastNode = this.nodes.pop();
    const lastScore = this.scores.pop();
    if (this.nodes.length > 0) {
      this.nodes[0] = lastNode;
      this.scores[0] = lastScore;
      let i = 0;
      for (;;) {
        const left = i * 2 + 1;
        const right = left + 1;
        let smallest = i;
        if (left < this.nodes.length && this.scores[left] < this.scores[smallest]) smallest = left;
        if (right < this.nodes.length && this.scores[right] < this.scores[smallest]) smallest = right;
        if (smallest === i) break;
        this.swap(smallest, i);
        i = smallest;
      }
    }
    return top;
  }

  swap(a, b) {
    const node = this.nodes[a];
    this.nodes[a] = this.nodes[b];
    this.nodes[b] = node;
    const score = this.scores[a];
    this.scores[a] = this.scores[b];
    this.scores[b] = score;
  }
}

const NEIGHBOURS = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

function chaikin(points, passes = 2) {
  let current = points;
  for (let pass = 0; pass < passes; pass++) {
    if (current.length < 3) return current;
    const next = [current[0]];
    for (let i = 0; i < current.length - 1; i++) {
      const a = current[i];
      const b = current[i + 1];
      next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
      next.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
    }
    next.push(current[current.length - 1]);
    current = next;
  }
  return current;
}

function pathLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return total;
}

function nearestPassable(world, table, x, y) {
  const startIndex = world.tileIndex(x, y);
  if (passable(table, world.surface[startIndex])) return startIndex;
  for (let radius = 1; radius <= 12; radius++) {
    for (let oy = -radius; oy <= radius; oy++) {
      for (let ox = -radius; ox <= radius; ox++) {
        const col = Math.floor(x / world.tile) + ox;
        const row = Math.floor(y / world.tile) + oy;
        if (col < 0 || row < 0 || col >= world.cols || row >= world.rows) continue;
        const index = row * world.cols + col;
        if (passable(table, world.surface[index])) return index;
      }
    }
  }
  return startIndex;
}

export function planTrail(world, from, to, mode = 'land') {
  const table = costTable(mode);
  const cols = world.cols;
  const rows = world.rows;
  const startIndex = nearestPassable(world, table, from.x, from.y);
  const goalIndex = world.tileIndex(to.x, to.y);
  const goalCol = goalIndex % cols;
  const goalRow = (goalIndex / cols) | 0;
  const goalPassable = passable(table, world.surface[goalIndex]);

  const gScore = new Float32Array(cols * rows).fill(Infinity);
  const cameFrom = new Int32Array(cols * rows).fill(-1);
  const closed = new Uint8Array(cols * rows);
  const heap = new NodeHeap();
  gScore[startIndex] = 0;
  heap.push(startIndex, 0);

  let bestIndex = startIndex;
  let bestHeuristic = Infinity;
  let expanded = 0;

  while (heap.size > 0 && expanded < 26000) {
    const current = heap.pop();
    if (closed[current] === 1) continue;
    closed[current] = 1;
    expanded += 1;
    const col = current % cols;
    const row = (current / cols) | 0;
    const heuristic = Math.hypot(col - goalCol, row - goalRow);
    if (heuristic < bestHeuristic) {
      bestHeuristic = heuristic;
      bestIndex = current;
    }
    if (current === goalIndex && goalPassable) break;
    const currentCost = table[SURFACE_NAMES[world.surface[current]]] ?? 1;
    for (const [dx, dy, step] of NEIGHBOURS) {
      const nCol = col + dx;
      const nRow = row + dy;
      if (nCol < 0 || nRow < 0 || nCol >= cols || nRow >= rows) continue;
      const neighbour = nRow * cols + nCol;
      if (closed[neighbour] === 1) continue;
      const neighbourCost = table[SURFACE_NAMES[world.surface[neighbour]]];
      if (!Number.isFinite(neighbourCost)) continue;
      if (dx !== 0 && dy !== 0) {
        // A one tile wide road can run diagonally; allow the step when the diagonal
        // itself is passable and at least one side touches the same road.
        if (!passable(table, world.surface[row * cols + nCol]) && !passable(table, world.surface[nRow * cols + col])) continue;
      }
      const stepCost = step * (currentCost + neighbourCost) * 0.5;
      const tentative = gScore[current] + stepCost;
      if (tentative < gScore[neighbour]) {
        gScore[neighbour] = tentative;
        cameFrom[neighbour] = current;
        heap.push(neighbour, tentative + Math.hypot(nCol - goalCol, nRow - goalRow) * 0.92);
      }
    }
  }

  const reachedGoal = goalPassable && closed[goalIndex] === 1;
  const endIndex = reachedGoal ? goalIndex : bestIndex;
  const tilePath = [];
  let cursor = endIndex;
  let guard = 0;
  while (cursor !== -1 && guard < 4000) {
    tilePath.push(cursor);
    if (cursor === startIndex) break;
    cursor = cameFrom[cursor];
    guard += 1;
  }
  tilePath.reverse();

  const points = tilePath.map((index) => ({
    x: (index % cols) * world.tile + world.tile / 2,
    y: ((index / cols) | 0) * world.tile + world.tile / 2,
  }));
  if (points.length === 0) points.push({ x: from.x, y: from.y });
  points[0] = { x: from.x, y: from.y };
  if (reachedGoal) points[points.length - 1] = { x: to.x, y: to.y };
  else points.push({ x: to.x, y: to.y });

  const smooth = chaikin(points, points.length > 6 ? 2 : 1);
  smooth[0] = { x: from.x, y: from.y };
  smooth[smooth.length - 1] = { x: to.x, y: to.y };
  return {
    mode,
    points: smooth,
    length: pathLength(smooth),
    complete: reachedGoal,
  };
}

export function trailMetres(units) {
  return Math.max(0, Math.round(units * METRES_PER_UNIT));
}
