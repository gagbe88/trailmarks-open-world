// Walking and driving. On foot the player reads the ground: roads are quick, forest and
// marsh are slow, and deep water stops her. Each ride has its own top speed, its own grip
// on every surface and its own rule about where it may go, so a truck wants the roads, a
// tractor wants the fields, a boat wants the river and the bay, and the glider shrugs at
// all of it. Enter, leave and summon live here too.

import { createCamera } from '../world/camera.js';

export const WALK_SPEED = 172;
export const ENTER_RANGE = 160;
export const SUMMON_RANGE = 220;

const FOOT_GRIP = {
  road: 1.24,
  grass: 1.0,
  field: 1.06,
  forest: 0.78,
  rock: 0.86,
  sand: 0.94,
  snow: 0.84,
  marsh: 0.58,
  water: 0,
};

export function createPlayer(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    facing: 0,
    walkPhase: 0,
    moving: false,
    speed: 0,
    onFoot: true,
    vehicleId: null,
  };
}

export function createVehicleInstances(vehicles) {
  return vehicles.map((def) => ({
    id: def.id,
    def,
    x: def.startX,
    y: def.startY,
    heading: 0,
    speed: 0,
    driver: false,
  }));
}

export function createPlayerCamera(player) {
  return createCamera(player.x, player.y);
}

export function vehicleById(state, id) {
  return state.vehicles.find((vehicle) => vehicle.id === id) ?? null;
}

export function nearestVehicleTo(state, x, y, range = ENTER_RANGE) {
  let best = null;
  let bestDistance = range;
  for (const vehicle of state.vehicles) {
    const distance = Math.hypot(vehicle.x - x, vehicle.y - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = vehicle;
    }
  }
  return best;
}

function blockedFor(state, x, y) {
  if (!state.world.inBounds(x, y)) return true;
  return state.world.isWater(x, y);
}

export function updateOnFoot(state, move, dt) {
  const player = state.player;
  const surface = state.world.surfaceAt(player.x, player.y);
  const grip = FOOT_GRIP[surface] ?? 1;
  const targetSpeed = WALK_SPEED * grip;
  const length = Math.hypot(move.x, move.y);
  const dirX = length > 0.01 ? move.x / length : 0;
  const dirY = length > 0.01 ? move.y / length : 0;
  const desiredX = dirX * targetSpeed;
  const desiredY = dirY * targetSpeed;
  const accel = length > 0.01 ? 12 : 9;
  player.vx += (desiredX - player.vx) * Math.min(1, accel * dt);
  player.vy += (desiredY - player.vy) * Math.min(1, accel * dt);
  const stepX = player.vx * dt;
  const stepY = player.vy * dt;
  if (!blockedFor(state, player.x + stepX, player.y)) {
    player.x += stepX;
  } else {
    player.vx *= 0.2;
  }
  if (!blockedFor(state, player.x, player.y + stepY)) {
    player.y += stepY;
  } else {
    player.vy *= 0.2;
  }
  player.speed = Math.hypot(player.vx, player.vy);
  player.moving = player.speed > 12;
  if (player.moving) {
    player.facing = Math.atan2(player.vy, player.vx);
    player.walkPhase += dt * (4 + player.speed * 0.055);
  }
}

function turnToward(current, target, rate) {
  let difference = target - current;
  while (difference > Math.PI) difference -= Math.PI * 2;
  while (difference < -Math.PI) difference += Math.PI * 2;
  const step = Math.sign(difference) * Math.min(Math.abs(difference), rate);
  return current + step;
}

export function updateDriving(state, move, dt) {
  const player = state.player;
  const vehicle = vehicleById(state, player.vehicleId);
  if (!vehicle) {
    player.onFoot = true;
    player.vehicleId = null;
    return;
  }
  const def = vehicle.def;
  const surface = state.world.surfaceAt(vehicle.x, vehicle.y);
  const multiplier = def.surface[surface] ?? 0;
  const allowed = def.allowed.includes(surface);
  const length = Math.hypot(move.x, move.y);
  if (length > 0.01) {
    const desired = Math.atan2(move.y, move.x);
    vehicle.heading = turnToward(vehicle.heading, desired, def.turnRate * dt * (0.6 + Math.min(1, Math.abs(vehicle.speed) / 180)));
  }
  const targetSpeed = length > 0.01 && allowed ? def.maxSpeed * multiplier : 0;
  const rate = length > 0.01 ? def.accel : def.accel * 1.6;
  if (vehicle.speed < targetSpeed) {
    vehicle.speed = Math.min(targetSpeed, vehicle.speed + rate * dt);
  } else {
    vehicle.speed = Math.max(targetSpeed, vehicle.speed - rate * 1.2 * dt);
  }
  const step = vehicle.speed * dt;
  const nextX = vehicle.x + Math.cos(vehicle.heading) * step;
  const nextY = vehicle.y + Math.sin(vehicle.heading) * step;
  const nextSurface = state.world.surfaceAt(nextX, nextY);
  if (def.allowed.includes(nextSurface)) {
    vehicle.x = nextX;
    vehicle.y = nextY;
  } else if (def.allowed.includes(state.world.surfaceAt(nextX, vehicle.y))) {
    vehicle.x = nextX;
    vehicle.speed *= 0.82;
  } else if (def.allowed.includes(state.world.surfaceAt(vehicle.x, nextY))) {
    vehicle.y = nextY;
    vehicle.speed *= 0.82;
  } else {
    vehicle.speed *= 0.35;
  }
  player.x = vehicle.x;
  player.y = vehicle.y;
  player.facing = vehicle.heading;
  player.speed = vehicle.speed;
  player.moving = Math.abs(vehicle.speed) > 14;
  state.vehicleSurface = surface;
}

export function updatePlayer(state, move, dt) {
  if (state.player.onFoot) updateOnFoot(state, move, dt);
  else updateDriving(state, move, dt);
  state.player.onFoot = state.player.vehicleId === null;
}

export function enterVehicle(state, vehicle) {
  state.player.onFoot = false;
  state.player.vehicleId = vehicle.id;
  state.player.x = vehicle.x;
  state.player.y = vehicle.y;
  vehicle.driver = true;
  state.vehicle = vehicle;
  state.vehicleSurface = state.world.surfaceAt(vehicle.x, vehicle.y);
}

export function exitVehicle(state) {
  const vehicle = vehicleById(state, state.player.vehicleId);
  if (!vehicle) return null;
  const offsets = [
    [0, vehicle.def.width * 0.9 + 26],
    [0, -(vehicle.def.width * 0.9 + 26)],
    [vehicle.def.length * 0.7 + 24, 0],
    [-(vehicle.def.length * 0.7 + 24), 0],
  ];
  let spot = { x: vehicle.x, y: vehicle.y };
  for (const [ox, oy] of offsets) {
    const x = vehicle.x + ox;
    const y = vehicle.y + oy;
    if (state.world.inBounds(x, y) && !state.world.isWater(x, y)) {
      spot = { x, y };
      break;
    }
  }
  vehicle.driver = false;
  vehicle.speed = 0;
  state.player.x = spot.x;
  state.player.y = spot.y;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.vehicleId = null;
  state.player.onFoot = true;
  state.player.speed = 0;
  state.vehicle = null;
  return vehicle;
}

export function summonVehicle(state) {
  if (state.time < state.summonReadyAt) return null;
  const player = state.player;
  let chosen = null;
  if (player.vehicleId !== null) {
    chosen = state.vehicles.find((vehicle) => vehicle.id !== player.vehicleId) ?? null;
  }
  if (chosen === null) {
    let bestDistance = Infinity;
    for (const vehicle of state.vehicles) {
      if (vehicle.id === player.vehicleId) continue;
      const distance = Math.hypot(vehicle.x - player.x, vehicle.y - player.y);
      if (distance < bestDistance) {
        bestDistance = distance;
        chosen = vehicle;
      }
    }
  }
  if (chosen === null) return null;
  const wantsWater = chosen.def.allowed.length === 2 && chosen.def.allowed.includes('water');
  let spot = null;
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + player.facing;
    const radius = 96 + (i % 4) * 26;
    const x = player.x + Math.cos(angle) * radius;
    const y = player.y + Math.sin(angle) * radius;
    if (!state.world.inBounds(x, y)) continue;
    const surface = state.world.surfaceAt(x, y);
    if (!chosen.def.allowed.includes(surface)) continue;
    if (wantsWater && !state.world.isWater(x, y)) continue;
    if (!wantsWater && state.world.isWater(x, y)) continue;
    spot = { x, y };
    break;
  }
  if (spot === null) {
    spot = wantsWater ? state.world.nearestWater(player.x, player.y, 900) : state.world.nearestLand(player.x, player.y, 900);
  }
  chosen.x = spot.x;
  chosen.y = spot.y;
  chosen.heading = player.facing;
  chosen.speed = 0;
  state.summonReadyAt = state.time + 1.2;
  state.summonPuff = { x: spot.x, y: spot.y, born: state.time };
  return chosen;
}
