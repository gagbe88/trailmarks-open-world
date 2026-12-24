// The twenty four trail tasks, in the order the player meets them. Each one names the
// landmark that gives it and the landmark it must reach, its kind and its reward in
// trail marks. Deliver tasks ask for a pickup at the giver first, find tasks end with a
// search at the target, and race tasks string three checkpoints across the country
// between giver and target. The order tours every district, so the first stamps already
// bring colour back to three of them.

export const TASK_TYPES = {
  deliver: { label: 'DELIVER', colour: '#ffc94a', verb: 'Deliver' },
  find: { label: 'FIND', colour: '#6fe0ff', verb: 'Find' },
  race: { label: 'RACE', colour: '#ff8f6a', verb: 'Race' },
};

export const TASKS = [
  { id: 'task-01', type: 'deliver', giver: 'harrow-mill', target: 'hayrick-field', title: 'Haul seed sacks to Hayrick Field', reward: 40 },
  { id: 'task-02', type: 'find', giver: 'clover-steps', target: 'sunwheel-arch', title: 'Find the sunwheel gear at Sunwheel Arch', reward: 40 },
  { id: 'task-03', type: 'deliver', giver: 'hayrick-field', target: 'willow-ferry', title: 'Carry honey jars to Willow Ferry', reward: 50 },
  { id: 'task-04', type: 'find', giver: 'fernway-camp', target: 'mossgate-ruins', title: 'Search Mossgate Ruins for the old map', reward: 50 },
  { id: 'task-05', type: 'race', giver: 'deeproot-garden', target: 'elder-stump', title: 'Race the hollow trail to Elder Stump', reward: 60 },
  { id: 'task-06', type: 'find', giver: 'petal-bridge', target: 'vintner-steps', title: 'Find the petal ledger at Vintner Steps', reward: 50 },
  { id: 'task-07', type: 'deliver', giver: 'willow-ferry', target: 'lantern-arch', title: 'Deliver river reeds to Lantern Arch', reward: 60 },
  { id: 'task-08', type: 'race', giver: 'rosecliff-crossroads', target: 'copper-kiln', title: 'Race the terrace switchbacks to Copper Kiln', reward: 70 },
  { id: 'task-09', type: 'race', giver: 'beehive-barn', target: 'amber-bell', title: 'Race the meadow bells to Amber Bell', reward: 60 },
  { id: 'task-10', type: 'deliver', giver: 'terrace-bell', target: 'tideglass-market', title: 'Take bell brass to Tideglass Market', reward: 60 },
  { id: 'task-11', type: 'find', giver: 'lantern-quay', target: 'gull-rock-light', title: 'Find the harbour lens at Gull Rock Light', reward: 60 },
  { id: 'task-12', type: 'race', giver: 'saltwind-docks', target: 'rope-walk-camp', title: 'Race the quay cranes to Rope Walk Camp', reward: 70 },
  { id: 'task-13', type: 'deliver', giver: 'bluekeel-yard', target: 'foundry-gate', title: 'Deliver keel plates to Foundry Gate', reward: 70 },
  { id: 'task-14', type: 'find', giver: 'sootstack-depot', target: 'ironbark-crane', title: 'Find the crane key at Ironbark Crane', reward: 60 },
  { id: 'task-15', type: 'race', giver: 'rivet-market', target: 'cinder-camp', title: 'Race the foundry flats to Cinder Camp', reward: 70 },
  { id: 'task-16', type: 'deliver', giver: 'ironbark-crane', target: 'frostpine-gate', title: 'Haul iron rails to Frostpine Gate', reward: 70 },
  { id: 'task-17', type: 'find', giver: 'pinewatch-camp', target: 'whitepeak-tower', title: 'Find the ice chart at Whitepeak Tower', reward: 60 },
  { id: 'task-18', type: 'race', giver: 'frostpine-gate', target: 'iceglass-light', title: 'Race the frozen shore to Iceglass Light', reward: 80 },
  { id: 'task-19', type: 'deliver', giver: 'snowdrift-depot', target: 'lavender-gate', title: 'Carry salt crates to Lavender Gate', reward: 70 },
  { id: 'task-20', type: 'find', giver: 'moonpetal-garden', target: 'wisp-field', title: 'Find the dusk lantern at Wisp Field', reward: 60 },
  { id: 'task-21', type: 'race', giver: 'duskwell-tower', target: 'starfall-ruins', title: 'Race the violet ridge to Starfall Ruins', reward: 80 },
  { id: 'task-22', type: 'deliver', giver: 'violet-camp', target: 'thornwatch-tower', title: 'Deliver dusk seeds to Thornwatch Tower', reward: 70 },
  { id: 'task-23', type: 'find', giver: 'amber-bell', target: 'beehive-barn', title: 'Find the harvest ledger at Beehive Barn', reward: 60 },
  { id: 'task-24', type: 'race', giver: 'rosecliff-crossroads', target: 'lantern-arch', title: 'Final trail race to Lantern Arch', reward: 100 },
];

export const RACE_CHECKPOINTS = 3;

export const TASK_BY_ID = new Map(TASKS.map((task, index) => [task.id, { task, index }]));
