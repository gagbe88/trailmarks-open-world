// The screenshot staging hook. A query string such as ?shot=cover asks the game to build
// a real, deterministic slice of play before the first frame: so many stamps, so many
// flags, the player at a chosen spot with a ride beside her, the camera at a chosen
// angle, the clock frozen. Nothing is composited and no panel is faked. The renderer then
// draws that state exactly as it draws any other frame.

import { TASKS } from '../data/tasks.js';
import { FLAGS } from '../data/flags.js';
import { createProgress } from './progressStore.js';
import { FLAG_MARKS } from './flagSystem.js';

const SHOT_NAMES = new Set(['cover', 'map', 'vehicle', 'progress', 'ending']);

export function readShotRequest() {
  try {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    return SHOT_NAMES.has(shot) ? shot : null;
  } catch {
    return null;
  }
}

function stampTasks(state, count) {
  for (let i = 0; i < count && i < TASKS.length; i++) state.progress.completed.add(TASKS[i].id);
}

function findFlags(state, count) {
  for (let i = 0; i < count && i < FLAGS.length; i++) state.progress.flags.add(FLAGS[i].id);
}

function awardMarks(state) {
  let marks = state.progress.flags.size * FLAG_MARKS;
  for (const task of TASKS) {
    if (state.progress.completed.has(task.id)) marks += task.reward;
  }
  state.progress.marks = marks;
}

function parkOthers(state, keepId) {
  for (const vehicle of state.vehicles) {
    if (vehicle.id === keepId) continue;
    vehicle.x = vehicle.def.startX;
    vehicle.y = vehicle.def.startY;
    vehicle.heading = 0;
    vehicle.speed = 0;
    vehicle.driver = false;
  }
}

export function stageScreenshot(state, shot) {
  state.progress = createProgress();
  state.mode = 'playing';
  state.toasts = [];
  state.waypoint = null;
  state.forceTaskStage = null;
  state.summonPuff = null;
  const player = state.player;
  player.vx = 0;
  player.vy = 0;
  player.vehicleId = null;
  player.onFoot = true;
  player.speed = 0;
  state.vehicle = null;
  state.frozen = true;
  if (shot === 'cover') {
    stampTasks(state, 6);
    findFlags(state, 37);
    awardMarks(state);
    player.x = 2080;
    player.y = 2120;
    player.facing = 0;
    const cart = state.vehicles.find((vehicle) => vehicle.def.kind === 'cart');
    parkOthers(state, cart ? cart.id : null);
    if (cart) {
      cart.x = 2185;
      cart.y = 2155;
      cart.heading = 0.12;
      cart.speed = 0;
      cart.driver = false;
    }
    state.camera.x = 2150;
    state.camera.y = 2050;
    state.camera.zoom = 0.9;
    state.time = 3.4;
    state.forceTaskStage = 'travel';
  } else if (shot === 'map') {
    stampTasks(state, 6);
    findFlags(state, 37);
    awardMarks(state);
    player.x = 2000;
    player.y = 2100;
    player.facing = 0;
    parkOthers(state, null);
    state.camera.x = 2150;
    state.camera.y = 2050;
    state.camera.zoom = 0.9;
    state.time = 3.1;
    state.mode = 'map';
    state.forceTaskStage = 'travel';
  } else if (shot === 'vehicle') {
    stampTasks(state, 12);
    findFlags(state, 44);
    awardMarks(state);
    const truck = state.vehicles.find((vehicle) => vehicle.def.kind === 'truck');
    parkOthers(state, truck ? truck.id : null);
    if (truck) {
      truck.x = 4250;
      truck.y = 2200;
      truck.heading = 0;
      truck.speed = 258;
      truck.driver = true;
      player.x = truck.x;
      player.y = truck.y;
      player.facing = truck.heading;
      player.onFoot = false;
      player.vehicleId = truck.id;
      state.vehicle = truck;
      state.vehicleSurface = state.world.surfaceAt(truck.x, truck.y);
    }
    state.camera.x = 4380;
    state.camera.y = 2200;
    state.camera.zoom = 0.8;
    state.time = 4.2;
    state.forceTaskStage = 'travel';
  } else if (shot === 'ending') {
    stampTasks(state, TASKS.length);
    findFlags(state, 100);
    awardMarks(state);
    player.x = 2385;
    player.y = 2190;
    player.facing = 0;
    parkOthers(state, null);
    state.camera.x = 2385;
    state.camera.y = 2100;
    state.camera.zoom = 0.9;
    state.time = 5.4;
    state.mode = 'ending';
    state.forceTaskStage = 'travel';
  } else if (shot === 'progress') {
    stampTasks(state, 9);
    findFlags(state, 37);
    awardMarks(state);
    player.x = 1900;
    player.y = 2250;
    player.facing = 0;
    parkOthers(state, null);
    state.camera.x = 2150;
    state.camera.y = 2050;
    state.camera.zoom = 0.9;
    state.time = 3.0;
    state.mode = 'passport';
    state.forceTaskStage = 'travel';
  }
}
