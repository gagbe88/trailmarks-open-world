// The camera and the oblique projection every renderer shares. The world is drawn from
// above and slightly ahead, so ground positions squash by the tilt while props stand up
// from their footprint. The camera trails the player, leans toward where the ride is
// heading, and never shows the void beyond the world edge.

import { clamp } from '../render/palette.js';

export const VIEW_TILT = 0.78;

export function createCamera(x = 0, y = 0) {
  return { x, y, zoom: 0.95, tilt: VIEW_TILT };
}

export function baseZoomFor(width, height) {
  return clamp(height / 505, 0.78, 1.55);
}

export function makeView(camera, width, height, time) {
  return {
    cam: camera,
    W: width,
    H: height,
    time,
    zoom: camera.zoom,
    tilt: camera.tilt,
  };
}

export function screenX(view, worldX) {
  return (worldX - view.cam.x) * view.zoom + view.W / 2;
}

export function screenY(view, worldY) {
  return (worldY - view.cam.y) * view.zoom * view.tilt + view.H / 2;
}

export function screenPoint(view, worldX, worldY) {
  return {
    x: (worldX - view.cam.x) * view.zoom + view.W / 2,
    y: (worldY - view.cam.y) * view.zoom * view.tilt + view.H / 2,
  };
}

export function worldPoint(view, sx, sy) {
  return {
    x: (sx - view.W / 2) / view.zoom + view.cam.x,
    y: (sy - view.H / 2) / (view.zoom * view.tilt) + view.cam.y,
  };
}

export function visibleWorld(view) {
  const halfWidth = view.W / (2 * view.zoom);
  const halfHeight = view.H / (2 * view.zoom * view.tilt);
  return {
    left: view.cam.x - halfWidth,
    right: view.cam.x + halfWidth,
    top: view.cam.y - halfHeight,
    bottom: view.cam.y + halfHeight,
  };
}

export function clampCamera(view, world) {
  const rect = visibleWorld(view);
  const halfWidth = (rect.right - rect.left) / 2;
  const halfHeight = (rect.bottom - rect.top) / 2;
  if (world.width > halfWidth * 2) {
    view.cam.x = clamp(view.cam.x, halfWidth, world.width - halfWidth);
  } else {
    view.cam.x = world.width / 2;
  }
  if (world.height > halfHeight * 2) {
    view.cam.y = clamp(view.cam.y, halfHeight, world.height - halfHeight);
  } else {
    view.cam.y = world.height / 2;
  }
}

export function followCamera(camera, target, velocity, width, height, world, dt, lead = 0.45) {
  const zoom = baseZoomFor(width, height);
  camera.zoom += (zoom - camera.zoom) * Math.min(1, dt * 4);
  const desiredX = target.x + velocity.x * lead;
  const desiredY = target.y + velocity.y * lead * 0.8;
  const follow = 1 - Math.exp(-dt * 5.5);
  camera.x += (desiredX - camera.x) * follow;
  camera.y += (desiredY - camera.y) * follow;
  const view = makeView(camera, width, height, 0);
  clampCamera(view, world);
}

export function snapCamera(camera, x, y, width, height, world) {
  camera.x = x;
  camera.y = y;
  camera.zoom = baseZoomFor(width, height);
  const view = makeView(camera, width, height, 0);
  clampCamera(view, world);
}

export function compassBearing(view, fromX, fromY, toX, toY) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const angle = Math.atan2(dx, -dy);
  return (angle + Math.PI * 2) % (Math.PI * 2);
}
