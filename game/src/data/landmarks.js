// Forty named landmarks, spread across the seven districts. Each one carries its map
// position, the icon the map and the world draw for it, and the colour of its beacon
// column. The world manifest in main.js counts this table, and the title screen, the
// full map legend and the passport all read the same numbers.

export const LANDMARKS = [
  // Ambervale Meadows
  { id: 'harrow-mill', name: 'Harrow Mill', short: 'Harrow Mill', district: 'ambervale', x: 760, y: 620, icon: 'mill', beacon: '#3fd0ff' },
  { id: 'clover-steps', name: 'Clover Steps', short: 'Clover Steps', district: 'ambervale', x: 1180, y: 520, icon: 'garden', beacon: '#3fd0ff' },
  { id: 'beehive-barn', name: 'Beehive Barn', short: 'Beehive Barn', district: 'ambervale', x: 1450, y: 880, icon: 'depot', beacon: '#3fd0ff' },
  { id: 'sunwheel-arch', name: 'Sunwheel Arch', short: 'Sunwheel Arch', district: 'ambervale', x: 700, y: 1120, icon: 'arch', beacon: '#3fd0ff' },
  { id: 'amber-bell', name: 'Amber Bell', short: 'Amber Bell', district: 'ambervale', x: 1050, y: 1180, icon: 'tower', beacon: '#3fd0ff' },
  { id: 'hayrick-field', name: 'Hayrick Field', short: 'Hayrick Field', district: 'ambervale', x: 1500, y: 1450, icon: 'camp', beacon: '#3fd0ff' },

  // Cobalt Harbour
  { id: 'lantern-quay', name: 'Lantern Quay', short: 'Lantern Quay', district: 'cobalt', x: 4900, y: 700, icon: 'lighthouse', beacon: '#ffd23f' },
  { id: 'saltwind-docks', name: 'Saltwind Docks', short: 'Saltwind Docks', district: 'cobalt', x: 5350, y: 1150, icon: 'dock', beacon: '#ffd23f' },
  { id: 'gull-rock-light', name: 'Gull Rock Light', short: 'Gull Rock', district: 'cobalt', x: 5650, y: 520, icon: 'lighthouse', beacon: '#ffd23f' },
  { id: 'rope-walk-camp', name: 'Rope Walk Camp', short: 'Rope Walk', district: 'cobalt', x: 4700, y: 1200, icon: 'camp', beacon: '#ffd23f' },
  { id: 'tideglass-market', name: 'Tideglass Market', short: 'Tideglass', district: 'cobalt', x: 5150, y: 1500, icon: 'market', beacon: '#ffd23f' },
  { id: 'bluekeel-yard', name: 'Bluekeel Yard', short: 'Bluekeel Yard', district: 'cobalt', x: 5550, y: 1750, icon: 'depot', beacon: '#ffd23f' },

  // Verdant Hollow
  { id: 'fernway-camp', name: 'Fernway Camp', short: 'Fernway Camp', district: 'verdant', x: 900, y: 2700, icon: 'camp', beacon: '#ffe066' },
  { id: 'mossgate-ruins', name: 'Mossgate Ruins', short: 'Mossgate', district: 'verdant', x: 1750, y: 2080, icon: 'ruin', beacon: '#ffe066' },
  { id: 'willow-ferry', name: 'Willow Ferry', short: 'Willow Ferry', district: 'verdant', x: 1900, y: 2250, icon: 'dock', beacon: '#ffe066' },
  { id: 'deeproot-garden', name: 'Deeproot Garden', short: 'Deeproot', district: 'verdant', x: 1600, y: 2750, icon: 'garden', beacon: '#ffe066' },
  { id: 'thornwatch-tower', name: 'Thornwatch Tower', short: 'Thornwatch', district: 'verdant', x: 500, y: 3100, icon: 'tower', beacon: '#ffe066' },
  { id: 'elder-stump', name: 'Elder Stump', short: 'Elder Stump', district: 'verdant', x: 1850, y: 2950, icon: 'camp', beacon: '#ffe066' },

  // Rosecliff Terraces
  { id: 'lantern-arch', name: 'Lantern Arch', short: 'Lantern Arch', district: 'rosecliff', x: 2385, y: 2190, icon: 'arch', beacon: '#4fe8ff' },
  { id: 'rosecliff-crossroads', name: 'Rosecliff Crossroads', short: 'Crossroads', district: 'rosecliff', x: 3300, y: 1700, icon: 'statue', beacon: '#4fe8ff' },
  { id: 'vintner-steps', name: 'Vintner Steps', short: 'Vintner Steps', district: 'rosecliff', x: 2950, y: 1300, icon: 'garden', beacon: '#4fe8ff' },
  { id: 'copper-kiln', name: 'Copper Kiln', short: 'Copper Kiln', district: 'rosecliff', x: 3650, y: 2050, icon: 'kiln', beacon: '#4fe8ff' },
  { id: 'terrace-bell', name: 'Terrace Bell', short: 'Terrace Bell', district: 'rosecliff', x: 2605, y: 2220, icon: 'tower', beacon: '#4fe8ff' },
  { id: 'petal-bridge', name: 'Petal Bridge', short: 'Petal Bridge', district: 'rosecliff', x: 2290, y: 1925, icon: 'bridge', beacon: '#4fe8ff' },

  // Ochre Foundry Flats
  { id: 'foundry-gate', name: 'Foundry Gate', short: 'Foundry Gate', district: 'ochre', x: 4850, y: 2350, icon: 'arch', beacon: '#5fe8ff' },
  { id: 'sootstack-depot', name: 'Sootstack Depot', short: 'Sootstack', district: 'ochre', x: 5450, y: 2600, icon: 'depot', beacon: '#5fe8ff' },
  { id: 'ironbark-crane', name: 'Ironbark Crane', short: 'Ironbark', district: 'ochre', x: 5750, y: 3000, icon: 'quarry', beacon: '#5fe8ff' },
  { id: 'cinder-camp', name: 'Cinder Camp', short: 'Cinder Camp', district: 'ochre', x: 4900, y: 3050, icon: 'camp', beacon: '#5fe8ff' },
  { id: 'rivet-market', name: 'Rivet Market', short: 'Rivet Market', district: 'ochre', x: 5200, y: 3350, icon: 'market', beacon: '#5fe8ff' },

  // Violet Dusk Fields
  { id: 'lavender-gate', name: 'Lavender Gate', short: 'Lavender Gate', district: 'violet', x: 1900, y: 3500, icon: 'arch', beacon: '#ffe36a' },
  { id: 'duskwell-tower', name: 'Duskwell Tower', short: 'Duskwell', district: 'violet', x: 2400, y: 3900, icon: 'tower', beacon: '#ffe36a' },
  { id: 'moonpetal-garden', name: 'Moonpetal Garden', short: 'Moonpetal', district: 'violet', x: 2800, y: 3550, icon: 'garden', beacon: '#ffe36a' },
  { id: 'violet-camp', name: 'Violet Camp', short: 'Violet Camp', district: 'violet', x: 1650, y: 3950, icon: 'camp', beacon: '#ffe36a' },
  { id: 'starfall-ruins', name: 'Starfall Ruins', short: 'Starfall', district: 'violet', x: 3000, y: 4000, icon: 'ruin', beacon: '#ffe36a' },
  { id: 'wisp-field', name: 'Wisp Field', short: 'Wisp Field', district: 'violet', x: 2650, y: 4100, icon: 'camp', beacon: '#ffe36a' },

  // Frostpine Reach
  { id: 'frostpine-gate', name: 'Frostpine Gate', short: 'Frostpine Gate', district: 'frostpine', x: 3950, y: 3300, icon: 'arch', beacon: '#ff9f5a' },
  { id: 'iceglass-light', name: 'Iceglass Light', short: 'Iceglass', district: 'frostpine', x: 4700, y: 3900, icon: 'lighthouse', beacon: '#ff9f5a' },
  { id: 'pinewatch-camp', name: 'Pinewatch Camp', short: 'Pinewatch', district: 'frostpine', x: 3600, y: 3750, icon: 'camp', beacon: '#ff9f5a' },
  { id: 'snowdrift-depot', name: 'Snowdrift Depot', short: 'Snowdrift', district: 'frostpine', x: 4900, y: 3500, icon: 'depot', beacon: '#ff9f5a' },
  { id: 'whitepeak-tower', name: 'Whitepeak Tower', short: 'Whitepeak', district: 'frostpine', x: 4300, y: 4150, icon: 'tower', beacon: '#ff9f5a' },
];

export const LANDMARK_BY_ID = new Map(LANDMARKS.map((landmark) => [landmark.id, landmark]));

export const ICON_KINDS = [
  'mill',
  'garden',
  'depot',
  'arch',
  'tower',
  'camp',
  'lighthouse',
  'dock',
  'ruin',
  'market',
  'kiln',
  'quarry',
  'bridge',
  'statue',
];
