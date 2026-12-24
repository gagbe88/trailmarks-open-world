// The passport record and its save file. Progress is a set of stamped task ids, a set of
// found flag ids, a mark total and the seconds on the trail. District colour is derived
// from the stamped tasks, never stored, so a save and a fresh run can never disagree
// about how awake a district is.

import { districtIndexById } from '../data/districts.js';

const SAVE_KEY = 'trailmarks.passport.v1';

export function createProgress() {
  return {
    completed: new Set(),
    flags: new Set(),
    marks: 0,
    playSeconds: 0,
  };
}

export function districtRestoration(progress, tasks, landmarkById, districts) {
  const totals = new Array(districts.length).fill(0);
  const stamped = new Array(districts.length).fill(0);
  for (const task of tasks) {
    const target = landmarkById.get(task.target);
    if (!target) continue;
    const index = districtIndexById(target.district);
    if (index < 0) continue;
    totals[index] += 1;
    if (progress.completed.has(task.id)) stamped[index] += 1;
  }
  return totals.map((total, index) => (total === 0 ? 1 : stamped[index] / total));
}

export function saveProgress(progress, extra = {}) {
  try {
    const payload = {
      version: 1,
      completed: [...progress.completed],
      flags: [...progress.flags],
      marks: progress.marks,
      playSeconds: Math.round(progress.playSeconds),
      player: extra.player ?? null,
      savedAt: extra.savedAt ?? 0,
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw === null) return null;
    const data = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return null;
    const progress = createProgress();
    if (Array.isArray(data.completed)) {
      for (const id of data.completed) if (typeof id === 'string') progress.completed.add(id);
    }
    if (Array.isArray(data.flags)) {
      for (const id of data.flags) if (typeof id === 'string') progress.flags.add(id);
    }
    progress.marks = Number.isFinite(data.marks) ? data.marks : 0;
    progress.playSeconds = Number.isFinite(data.playSeconds) ? data.playSeconds : 0;
    return { progress, player: data.player ?? null };
  } catch {
    return null;
  }
}

export function clearProgress() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Storage may be denied on a locked down browser; the trail simply does not persist.
  }
}

export function hasSavedTrail() {
  try {
    return window.localStorage.getItem(SAVE_KEY) !== null;
  } catch {
    return false;
  }
}
