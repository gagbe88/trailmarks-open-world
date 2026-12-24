// Trailmarks: 40 Landmarks, 7 Districts, 24 Tasks, 100 Flags, 5 Rides in One Open World.
//
// One continuous oblique top down world drawn on a 2D canvas. The player walks with WASD
// or the arrow keys, takes any of five rides with E, calls a ride with V and sets a route
// waypoint with a mouse click. A thick dotted compass trail runs from her feet to the
// active task, mirrored on the minimap and the full map, with beacon columns over every
// landmark and the distance in metres on the task banner. Stamped tasks bring colour back
// to grey districts and fill the passport. M or Tab opens the world map, Q the passport.
//
// The manifest below is the literal count of everything in the data tables. The title
// screen, the map legend, the passport and the README all read these same numbers.

export const WORLD_MANIFEST = {
  title: 'Trailmarks',
  subtitle: '40 Landmarks, 7 Districts, 24 Tasks, 100 Flags, 5 Rides in One Open World',
  districts: 7,
  landmarks: 40,
  tasks: 24,
  flags: 100,
  vehicles: 5,
  worldWidth: 6400,
  worldHeight: 4352,
  tileSize: 64,
};

import { DISTRICTS } from './data/districts.js';
import { LANDMARKS } from './data/landmarks.js';
import { TASKS } from './data/tasks.js';
import { FLAGS } from './data/flags.js';
import { VEHICLES } from './data/vehicles.js';
import { NPCS } from './data/npcs.js';
import { createTerrainWorld } from './world/terrainGrid.js';
import { planTrail, trailMetres } from './world/routePlanner.js';
import { makeView, followCamera, worldPoint, visibleWorld, baseZoomFor } from './world/camera.js';
import { drawTerrain, drawRoads, drawSunPatch, drawSkyGlow } from './render/worldRenderer.js';
import { collectProps, buildPropPalettes, drawProp } from './render/propRenderer.js';
import { drawLandmarkStructure, drawBeacon, drawLandmarkNameplate } from './render/landmarkRenderer.js';
import { drawPlayer, drawVehicle, drawNpc, drawFlag, drawSummonPuff } from './render/actors.js';
import { drawTrail, drawWaypointMarker, drawCheckpointRing } from './render/trailRenderer.js';
import { drawHud } from './ui/hud.js';
import { drawFullMapScreen } from './ui/fullMapScreen.js';
import { drawPassportScreen } from './ui/passportScreen.js';
import { drawTitleScreen } from './ui/titleScreen.js';
import { drawEndingScreen } from './ui/endingScreen.js';
import { drawVignette } from './ui/uiKit.js';
import { shadeHex } from './render/palette.js';
import {
  createPlayer,
  createVehicleInstances,
  updatePlayer,
  enterVehicle,
  exitVehicle,
  summonVehicle,
  nearestVehicleTo,
  vehicleById,
} from './systems/playerController.js';
import { buildActiveTask, updateTaskProgress, objectivePoint } from './systems/taskSystem.js';
import { createProgress, loadProgress, saveProgress, clearProgress, hasSavedTrail, districtRestoration } from './systems/progressStore.js';
import { updateFlags } from './systems/flagSystem.js';
import { readShotRequest, stageScreenshot } from './systems/screenshotStager.js';

const START_X = 880;
const START_Y = 740;

const canvas = document.getElementById('game');
const context = canvas.getContext('2d', { alpha: false });
const state = createGameState();

function createGameState() {
  const world = createTerrainWorld(DISTRICTS);
  const landmarkById = new Map(LANDMARKS.map((landmark) => [landmark.id, landmark]));
  const districtIndexById = new Map(DISTRICTS.map((district, index) => [district.id, index]));
  const vehicles = createVehicleInstances(VEHICLES);
  const npcs = NPCS.map((npc) => {
    const landmark = landmarkById.get(npc.landmark);
    return {
      ...npc,
      x: landmark.x + 54,
      y: landmark.y + 44,
      landmarkName: landmark.name,
    };
  });
  const player = createPlayer(START_X, START_Y);
  const camera = { x: START_X + 120, y: START_Y - 40, zoom: 0.95, tilt: 0.78 };
  return {
    mode: 'title',
    world,
    districts: DISTRICTS,
    districtIndexById,
    landmarks: LANDMARKS,
    landmarkById,
    tasks: TASKS,
    flags: FLAGS,
    vehicles,
    npcs,
    progress: createProgress(),
    player,
    camera,
    vehicle: null,
    vehicleSurface: 'road',
    task: null,
    route: null,
    routeKey: '',
    routeFrom: { x: 0, y: 0 },
    routeRefreshAt: 0,
    waypoint: null,
    waypointRoute: null,
    restorations: [],
    distanceMetres: 0,
    toasts: [],
    time: 0,
    uiScale: 1,
    hasSave: false,
    shot: null,
    frozen: false,
    forceTaskStage: null,
    nearVehicle: null,
    nearNpc: null,
    playerSpeed: 0,
    summonReadyAt: 0,
    summonPuff: null,
    nextSaveAt: 0,
    pendingEndingAt: null,
    viewWidth: 0,
    viewHeight: 0,
  };
}

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.max(320, window.innerWidth);
  const height = Math.max(240, window.innerHeight);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  state.viewWidth = width;
  state.viewHeight = height;
  state.uiScale = Math.min(2, Math.max(0.7, height / 480));
  if (state.shot === null) {
    state.camera.zoom = baseZoomFor(width, height);
  }
}

function pushToast(textValue, colour) {
  state.toasts.push({ text: textValue, colour, born: state.time, life: 3.4 });
  if (state.toasts.length > 3) state.toasts.shift();
}

function refreshRestorations() {
  state.restorations = districtRestoration(state.progress, TASKS, state.landmarkById, DISTRICTS);
}

function refreshTask() {
  state.task = buildActiveTask(state);
  if (state.task !== null && state.forceTaskStage !== null) {
    state.task.stage = state.forceTaskStage;
    state.forceTaskStage = null;
  }
  state.route = null;
  state.routeKey = '';
}

function trailMode() {
  if (state.player.vehicleId === null) return 'land';
  const vehicle = vehicleById(state, state.player.vehicleId);
  return vehicle !== null && vehicle.def.kind === 'boat' ? 'water' : 'land';
}

function ensureRoute() {
  if (state.task === null) {
    state.route = null;
    state.distanceMetres = 0;
    return;
  }
  const objective = objectivePoint(state.task);
  if (objective === null) return;
  const mode = trailMode();
  const key = `${state.task.task.id}|${state.task.stage}|${state.task.checkpointIndex}|${mode}`;
  const moved = Math.hypot(state.player.x - state.routeFrom.x, state.player.y - state.routeFrom.y);
  const stale = state.route === null || state.routeKey !== key || moved > 64;
  if (!stale) {
    state.distanceMetres = trailMetres(state.route.length);
    return;
  }
  if (state.time < state.routeRefreshAt && state.routeKey === key) {
    state.distanceMetres = trailMetres(state.route.length);
    return;
  }
  state.route = planTrail(state.world, state.player, objective, mode);
  state.routeKey = key;
  state.routeFrom = { x: state.player.x, y: state.player.y };
  state.routeRefreshAt = state.time + 0.35;
  state.distanceMetres = trailMetres(state.route.length);
}

function ensureWaypointRoute() {
  if (state.waypoint === null) {
    state.waypointRoute = null;
    return;
  }
  state.waypointRoute = planTrail(state.world, state.player, state.waypoint, trailMode());
}

function saveNow() {
  saveProgress(state.progress, {
    player: { x: state.player.x, y: state.player.y, vehicleId: state.player.vehicleId },
    savedAt: state.time,
  });
}

function resetVehicles() {
  state.vehicles = createVehicleInstances(VEHICLES);
  state.vehicle = null;
  state.player.vehicleId = null;
  state.player.onFoot = true;
}

function startTrail(resume) {
  state.mode = 'playing';
  if (!resume) {
    state.player.x = START_X;
    state.player.y = START_Y;
    state.camera.x = START_X + 120;
    state.camera.y = START_Y - 40;
  }
  state.player.vx = 0;
  state.player.vy = 0;
  refreshTask();
  refreshRestorations();
  ensureRoute();
  pushToast(resume ? 'TRAIL RESUMED' : 'THE TRAIL OPENS', '#ffd23f');
  if (state.progress.completed.size >= TASKS.length) state.mode = 'ending';
  saveNow();
}

function newTrail() {
  clearProgress();
  state.progress = createProgress();
  resetVehicles();
  state.waypoint = null;
  state.pendingEndingAt = null;
  state.hasSave = false;
  startTrail(false);
}

function toggleMode(target) {
  if (state.mode === target) {
    state.mode = 'playing';
    return;
  }
  if (state.mode === 'playing' || state.mode === target) state.mode = target;
}

function handleKeyDown(key) {
  const lower = key.toLowerCase();
  if (key === 'Enter') {
    if (state.mode === 'title') {
      startTrail(state.hasSave);
    } else if (state.mode === 'ending') {
      state.mode = 'playing';
    }
    return;
  }
  if (lower === 'n' && (state.mode === 'title' || state.mode === 'ending')) {
    newTrail();
    return;
  }
  if (key === 'Tab' || lower === 'm') {
    if (state.mode === 'playing' || state.mode === 'map') toggleMode('map');
    return;
  }
  if (lower === 'q') {
    if (state.mode === 'playing' || state.mode === 'passport') toggleMode('passport');
    return;
  }
  if (key === 'Escape') {
    if (state.mode === 'map' || state.mode === 'passport') state.mode = 'playing';
    return;
  }
  if (state.mode !== 'playing') return;
  if (lower === 'e') {
    if (state.player.vehicleId !== null) {
      const left = exitVehicle(state);
      if (left !== null) pushToast(`LEFT THE ${left.def.name.toUpperCase()}`, '#8fe8ff');
    } else {
      const near = nearestVehicleTo(state, state.player.x, state.player.y);
      if (near !== null) {
        enterVehicle(state, near);
        pushToast(`ABOARD THE ${near.def.name.toUpperCase()}`, near.def.body);
        state.route = null;
        state.routeKey = '';
        ensureRoute();
      }
    }
    return;
  }
  if (lower === 'v') {
    const summoned = summonVehicle(state);
    if (summoned !== null) pushToast(`${summoned.def.name.toUpperCase()} SUMMONED`, '#ffe36a');
    else pushToast('NO RIDE IN REACH', '#ff9f6a');
  }
}

function readMove() {
  let x = 0;
  let y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  return { x, y };
}

function update(dt) {
  if (state.frozen) {
    ensureRoute();
    return;
  }
  state.time += dt;
  if (state.mode !== 'playing') return;
  state.progress.playSeconds += dt;
  updatePlayer(state, readMove(), dt);
  state.playerSpeed = state.player.speed;
  state.nearVehicle = state.player.onFoot ? nearestVehicleTo(state, state.player.x, state.player.y) : null;
  state.nearNpc = null;
  let bestNpc = 150;
  for (const npc of state.npcs) {
    const distance = Math.hypot(npc.x - state.player.x, npc.y - state.player.y);
    if (distance < bestNpc) {
      bestNpc = distance;
      state.nearNpc = npc;
    }
  }
  if (state.pendingEndingAt === null) {
    const events = updateTaskProgress(state);
    for (const event of events) {
      pushToast(event.text, event.colour);
      if (event.type === 'complete') {
        refreshRestorations();
        refreshTask();
        ensureRoute();
        saveNow();
        if (state.progress.completed.size >= TASKS.length) state.pendingEndingAt = state.time + 1.8;
      }
    }
  }
  const flagEvents = updateFlags(state);
  for (const event of flagEvents) pushToast(event.text, event.colour);
  if (flagEvents.length > 0) saveNow();
  ensureRoute();
  if (state.time > state.nextSaveAt) {
    saveNow();
    state.nextSaveAt = state.time + 8;
  }
  if (state.pendingEndingAt !== null && state.time >= state.pendingEndingAt) {
    state.mode = 'ending';
    state.pendingEndingAt = null;
  }
  const velocity = state.player.vehicleId !== null ? { x: Math.cos(state.player.facing) * state.player.speed, y: Math.sin(state.player.facing) * state.player.speed } : { x: state.player.vx, y: state.player.vy };
  followCamera(state.camera, state.player, velocity, state.viewWidth, state.viewHeight, state.world, dt);
}

function drawScene(ctx, view) {
  const palettes = buildPropPalettes(DISTRICTS, state.restorations);
  drawTerrain(ctx, view, state.world, DISTRICTS, state.restorations);
  drawRoads(ctx, view, state.world);
  drawSunPatch(ctx, view);
  if (state.route !== null && state.mode !== 'title') {
    drawTrail(ctx, view, state.route.points, { time: state.time, spacing: 30, radius: 7, colour: '#ffd23f', core: '#fff8c4' });
  }
  if (state.waypointRoute !== null && state.mode !== 'title') {
    drawTrail(ctx, view, state.waypointRoute.points, { time: state.time, spacing: 24, radius: 4, colour: '#8fe8ff', core: '#e8fbff' });
  }
  if (state.task !== null && state.task.task.type === 'race' && state.task.stage === 'travel' && state.mode !== 'title') {
    for (let i = 0; i < state.task.checkpoints.length; i++) {
      const checkpoint = state.task.checkpoints[i];
      drawCheckpointRing(ctx, view, checkpoint, i, i === state.task.checkpointIndex, state.time);
    }
  }
  if (state.waypoint !== null && state.mode !== 'title') {
    drawWaypointMarker(ctx, view, state.waypoint, state.time);
  }
  const rect = visibleWorld(view);
  const activeTarget = state.task !== null && state.mode !== 'title' ? state.task.targetLandmark.id : null;
  for (const landmark of LANDMARKS) {
    if (landmark.x < rect.left - 220 || landmark.x > rect.right + 220 || landmark.y < rect.top - 260 || landmark.y > rect.bottom + 200) continue;
    drawBeacon(ctx, view, landmark, shadeHex(landmark.beacon, -0.2), landmark.id === activeTarget, state.time);
  }
  const entities = [];
  for (const prop of collectProps(state.world, view, DISTRICTS)) {
    entities.push({ y: prop.y, kind: 'prop', ref: prop });
  }
  for (const landmark of LANDMARKS) {
    if (landmark.x < rect.left - 200 || landmark.x > rect.right + 200 || landmark.y < rect.top - 200 || landmark.y > rect.bottom + 160) continue;
    entities.push({ y: landmark.y, kind: 'landmark', ref: landmark });
  }
  for (const npc of state.npcs) {
    if (npc.x < rect.left - 120 || npc.x > rect.right + 120 || npc.y < rect.top - 120 || npc.y > rect.bottom + 120) continue;
    entities.push({ y: npc.y, kind: 'npc', ref: npc });
  }
  for (const flag of state.flags) {
    if (state.progress.flags.has(flag.id)) continue;
    if (flag.x < rect.left - 60 || flag.x > rect.right + 60 || flag.y < rect.top - 60 || flag.y > rect.bottom + 60) continue;
    entities.push({ y: flag.y, kind: 'flag', ref: flag });
  }
  for (const vehicle of state.vehicles) {
    if (vehicle.x < rect.left - 160 || vehicle.x > rect.right + 160 || vehicle.y < rect.top - 160 || vehicle.y > rect.bottom + 160) continue;
    entities.push({ y: vehicle.y, kind: 'vehicle', ref: vehicle });
  }
  if (state.player.onFoot && state.mode !== 'title') {
    entities.push({ y: state.player.y, kind: 'player', ref: state.player });
  }
  entities.sort((a, b) => a.y - b.y);
  for (const entity of entities) {
    if (entity.kind === 'prop') {
      drawProp(ctx, view, entity.ref, palettes, state.time);
    } else if (entity.kind === 'landmark') {
      const landmark = entity.ref;
      const restoration = state.restorations[state.districtIndexById.get(landmark.district)] ?? 1;
      drawLandmarkStructure(ctx, view, landmark, { accent: accentFor(landmark, restoration), ground: '#d8cdb8' }, state.time);
    } else if (entity.kind === 'npc') {
      drawNpc(ctx, view, entity.ref, state.time, entity.ref === state.nearNpc && state.mode === 'playing');
    } else if (entity.kind === 'flag') {
      const restoration = state.restorations[state.districtIndexById.get(entity.ref.district)] ?? 1;
      drawFlag(ctx, view, entity.ref, accentForDistrict(entity.ref.district, restoration), state.time);
    } else if (entity.kind === 'vehicle') {
      drawVehicle(ctx, view, entity.ref, state.time);
    } else if (entity.kind === 'player') {
      drawPlayer(ctx, view, state.player, state.time);
    }
  }
  if (state.summonPuff !== null) {
    const age = state.time - state.summonPuff.born;
    if (age < 1.2) drawSummonPuff(ctx, view, state.summonPuff.x, state.summonPuff.y, 60 + age * 90, 0.7 - age * 0.55);
    else state.summonPuff = null;
  }
  if (state.mode !== 'title') {
    const nameplates = [];
    for (const landmark of LANDMARKS) {
      if (landmark.x < rect.left - 120 || landmark.x > rect.right + 120 || landmark.y < rect.top - 160 || landmark.y > rect.bottom + 120) continue;
      const distance = Math.hypot(landmark.x - state.player.x, landmark.y - state.player.y);
      if (distance > 1050) continue;
      nameplates.push({ landmark, distance });
    }
    nameplates.sort((a, b) => {
      const aActive = a.landmark.id === activeTarget ? 0 : 1;
      const bActive = b.landmark.id === activeTarget ? 0 : 1;
      return aActive - bActive || a.distance - b.distance;
    });
    const s = state.uiScale;
    const avoid = [
      { x: 16 * s, y: 14 * s, w: 386 * s, h: 108 * s },
      { x: (view.W - 430 * s) / 2, y: 14 * s, w: 430 * s, h: 34 * s },
      { x: view.W - 336 * s, y: 14 * s, w: 320 * s, h: 204 * s },
      { x: 16 * s, y: view.H - 52 * s, w: 428 * s, h: 36 * s },
      { x: view.W - 304 * s, y: view.H - 86 * s, w: 288 * s, h: 70 * s },
      { x: view.W / 2 + (state.player.x - view.cam.x) * view.zoom - 46 * s, y: view.H / 2 + (state.player.y - view.cam.y) * view.zoom * view.tilt - 104 * s, w: 92 * s, h: 116 * s },
    ];
    const shown = nameplates.slice(0, 6);
    for (const entry of shown) {
      drawLandmarkNameplate(ctx, view, entry.landmark, {
        active: entry.landmark.id === activeTarget,
        accent: entry.landmark.beacon,
        distanceMetres: entry.landmark.id === activeTarget ? state.distanceMetres : trailMetres(entry.distance),
        districtName: DISTRICTS[state.districtIndexById.get(entry.landmark.district)].short,
        avoid,
      });
    }
  }
  drawSkyGlow(ctx, view);
}

function accentFor(landmark, restoration) {
  return accentForDistrict(landmark.district, restoration);
}

function accentForDistrict(districtId, restoration) {
  const district = DISTRICTS[state.districtIndexById.get(districtId)];
  return mixAccent(district.accent, restoration);
}

function mixAccent(accent, restoration) {
  if (restoration <= 0.001) return '#9aa4a8';
  return accent;
}

function render() {
  const view = makeView(state.camera, state.viewWidth, state.viewHeight, state.time);
  context.fillStyle = '#0e1a22';
  context.fillRect(0, 0, state.viewWidth, state.viewHeight);
  drawScene(context, view);
  drawVignette(context, state.viewWidth, state.viewHeight);
  if (state.mode === 'playing') {
    drawHud(context, view, state);
  } else if (state.mode === 'title') {
    drawTitleScreen(context, view, state);
  } else if (state.mode === 'map') {
    drawFullMapScreen(context, view, state);
  } else if (state.mode === 'passport') {
    drawPassportScreen(context, view, state);
  } else if (state.mode === 'ending') {
    drawEndingScreen(context, view, state);
  }
}

const keys = new Set();

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab' || event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  if (!event.repeat) handleKeyDown(event.key);
  keys.add(event.key.toLowerCase());
});

window.addEventListener('keyup', (event) => {
  keys.delete(event.key.toLowerCase());
});

window.addEventListener('blur', () => keys.clear());

canvas.addEventListener('pointerdown', (event) => {
  if (state.mode !== 'playing') return;
  const bounds = canvas.getBoundingClientRect();
  const view = makeView(state.camera, state.viewWidth, state.viewHeight, state.time);
  const target = worldPoint(view, event.clientX - bounds.left, event.clientY - bounds.top);
  if (target.x < 0 || target.y < 0 || target.x > state.world.width || target.y > state.world.height) return;
  state.waypoint = target;
  ensureWaypointRoute();
  pushToast('WAYPOINT SET', '#8fe8ff');
});

window.addEventListener('resize', () => {
  resizeCanvas();
});

window.addEventListener('beforeunload', () => {
  if (state.shot === null) saveNow();
});

function boot() {
  resizeCanvas();
  const shot = readShotRequest();
  if (shot !== null) {
    state.shot = shot;
    stageScreenshot(state, shot);
    refreshRestorations();
    refreshTask();
    ensureRoute();
  } else {
    const saved = loadProgress();
    if (saved !== null) {
      state.progress = saved.progress;
      state.hasSave = true;
      if (saved.player !== null && Number.isFinite(saved.player.x) && Number.isFinite(saved.player.y)) {
        state.player.x = saved.player.x;
        state.player.y = saved.player.y;
      }
    }
    refreshRestorations();
    refreshTask();
    ensureRoute();
    state.camera.x = state.player.x + 120;
    state.camera.y = state.player.y - 40;
  }
  state.nextSaveAt = state.time + 8;
  let last = performance.now();
  const frame = (now) => {
    const raw = (now - last) / 1000;
    last = now;
    const dt = Math.min(0.05, Math.max(0, raw));
    update(state.frozen ? 0 : dt);
    render();
    window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);
}

boot();

export { state };
