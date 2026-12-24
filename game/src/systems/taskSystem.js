// The task machine. It picks the first unstamped task, builds its checkpoints for a race,
// and watches the player: a deliver task opens with a pickup at the giver, a race task
// counts three checkpoint rings in order, and every kind ends with a stamp at the target
// landmark. Each step returns an event so the heads up display can toast it.

import { RACE_CHECKPOINTS } from '../data/tasks.js';

export function buildActiveTask(state) {
  const index = state.tasks.findIndex((task) => !state.progress.completed.has(task.id));
  if (index === -1) return null;
  const task = state.tasks[index];
  const giverLandmark = state.landmarkById.get(task.giver);
  const targetLandmark = state.landmarkById.get(task.target);
  const checkpoints = task.type === 'race' ? buildCheckpoints(giverLandmark, targetLandmark, state.world) : [];
  return {
    task,
    index,
    giverLandmark,
    targetLandmark,
    checkpoints,
    checkpointIndex: 0,
    stage: task.type === 'deliver' ? 'pickup' : 'travel',
  };
}

export function buildCheckpoints(giver, target, world) {
  const checkpoints = [];
  const dx = target.x - giver.x;
  const dy = target.y - giver.y;
  const length = Math.hypot(dx, dy) || 1;
  const nx = -dy / length;
  const ny = dx / length;
  const fractions = [0.3, 0.55, 0.8];
  for (let i = 0; i < RACE_CHECKPOINTS; i++) {
    const t = fractions[i] ?? (i + 1) / (RACE_CHECKPOINTS + 1);
    const side = i % 2 === 0 ? 1 : -1;
    const offset = 110 + i * 30;
    let x = giver.x + dx * t + nx * offset * side;
    let y = giver.y + dy * t + ny * offset * side;
    const land = world.nearestLand(x, y, 400);
    checkpoints.push({ x: land.x, y: land.y });
  }
  return checkpoints;
}

export function objectivePoint(task) {
  if (!task) return null;
  if (task.stage === 'pickup') return { x: task.giverLandmark.x, y: task.giverLandmark.y };
  if (task.task.type === 'race' && task.checkpointIndex < task.checkpoints.length) {
    return task.checkpoints[task.checkpointIndex];
  }
  return { x: task.targetLandmark.x, y: task.targetLandmark.y };
}

export function objectiveLabel(task) {
  if (!task) return '';
  if (task.stage === 'pickup') return `Pick up at ${task.giverLandmark.name}`;
  if (task.task.type === 'race' && task.checkpointIndex < task.checkpoints.length) {
    return `Checkpoint ${task.checkpointIndex + 1} of ${task.checkpoints.length}`;
  }
  return task.targetLandmark.name;
}

export function distanceToObjective(state) {
  const objective = objectivePoint(state.task);
  if (!objective) return 0;
  return Math.hypot(objective.x - state.player.x, objective.y - state.player.y);
}

export function updateTaskProgress(state) {
  const events = [];
  const task = state.task;
  if (!task) return events;
  const px = state.player.x;
  const py = state.player.y;
  if (task.stage === 'pickup') {
    const distance = Math.hypot(task.giverLandmark.x - px, task.giverLandmark.y - py);
    if (distance < 96) {
      task.stage = 'travel';
      events.push({ type: 'pickup', task, text: `PICKED UP AT ${task.giverLandmark.name.toUpperCase()}`, colour: '#ffc94a' });
    }
    return events;
  }
  if (task.task.type === 'race' && task.checkpointIndex < task.checkpoints.length) {
    const checkpoint = task.checkpoints[task.checkpointIndex];
    const distance = Math.hypot(checkpoint.x - px, checkpoint.y - py);
    if (distance < 82) {
      task.checkpointIndex += 1;
      events.push({
        type: 'checkpoint',
        task,
        text: `CHECKPOINT ${task.checkpointIndex} OF ${task.checkpoints.length}`,
        colour: '#ff8f6a',
      });
      if (task.checkpointIndex < task.checkpoints.length) return events;
    }
    if (task.checkpointIndex < task.checkpoints.length) return events;
  }
  const distanceToTarget = Math.hypot(task.targetLandmark.x - px, task.targetLandmark.y - py);
  if (distanceToTarget < 92) {
    state.progress.completed.add(task.task.id);
    state.progress.marks += task.task.reward;
    events.push({
      type: 'complete',
      task,
      text: `STAMPED ${task.targetLandmark.name.toUpperCase()}  +${task.task.reward} MARKS`,
      colour: '#9fe8a8',
    });
  }
  return events;
}
