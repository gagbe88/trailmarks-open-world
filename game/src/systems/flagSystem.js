// The hundred pennant flags. Walking or driving within arm's reach of one picks it up,
// adds a few trail marks and ticks the flag counter. The set lives in the passport save,
// so a flag found once stays found.

export const FLAG_MARKS = 5;
export const FLAG_REACH = 62;

export function updateFlags(state) {
  const events = [];
  const player = state.player;
  for (const flag of state.flags) {
    if (state.progress.flags.has(flag.id)) continue;
    const dx = flag.x - player.x;
    const dy = flag.y - player.y;
    if (dx * dx + dy * dy > FLAG_REACH * FLAG_REACH) continue;
    state.progress.flags.add(flag.id);
    state.progress.marks += FLAG_MARKS;
    events.push({
      type: 'flag',
      text: `FLAG ${state.progress.flags.size} OF ${state.flags.length}`,
      colour: '#8fe8ff',
    });
  }
  return events;
}

export function nearestUnfoundFlag(state, maxDistance = 1200) {
  let best = null;
  let bestDistance = maxDistance;
  for (const flag of state.flags) {
    if (state.progress.flags.has(flag.id)) continue;
    const distance = Math.hypot(flag.x - state.player.x, flag.y - state.player.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = flag;
    }
  }
  return best;
}
