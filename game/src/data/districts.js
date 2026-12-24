// The seven districts of the Trailmarks world. Each district owns a seed point that
// decides which tiles belong to it, a saturated daylight palette, and a prop theme the
// world renderer uses to dress its ground. A district starts grey and regains its full
// colour as its tasks are stamped, so these colours are also the reward the player sees.

export const DISTRICTS = [
  {
    id: 'ambervale',
    name: 'Ambervale Meadows',
    short: 'Ambervale',
    seedX: 1150,
    seedY: 1050,
    ground: ['#e9c34a', '#f5d769', '#d3a936'],
    accent: '#ff9f2e',
    propTheme: 'meadow',
    surfaceBias: { grass: 0.64, field: 0.36 },
    blurb: 'Wheat, hayricks and wide gold fields.',
  },
  {
    id: 'cobalt',
    name: 'Cobalt Harbour',
    short: 'Cobalt',
    seedX: 5150,
    seedY: 950,
    ground: ['#7ed3c0', '#9ce4d3', '#5fbfae'],
    accent: '#1f8fd8',
    propTheme: 'harbour',
    surfaceBias: { grass: 0.55, sand: 0.45 },
    blurb: 'Salt wind, painted boats and a blue bay.',
  },
  {
    id: 'verdant',
    name: 'Verdant Hollow',
    short: 'Verdant',
    seedX: 1150,
    seedY: 3000,
    ground: ['#4fc45e', '#6fd97a', '#37a84a'],
    accent: '#2f9e55',
    propTheme: 'forest',
    surfaceBias: { forest: 0.58, grass: 0.42 },
    blurb: 'Deep pines, ferns and quiet river bends.',
  },
  {
    id: 'rosecliff',
    name: 'Rosecliff Terraces',
    short: 'Rosecliff',
    seedX: 3300,
    seedY: 1750,
    ground: ['#e5806e', '#f29a86', '#cd6455'],
    accent: '#d6494a',
    propTheme: 'terrace',
    surfaceBias: { field: 0.6, rock: 0.4 },
    blurb: 'Vine rows stacked on warm red stone.',
  },
  {
    id: 'ochre',
    name: 'Ochre Foundry Flats',
    short: 'Ochre',
    seedX: 5250,
    seedY: 2650,
    ground: ['#dd9540', '#ecab55', '#c47b2f'],
    accent: '#b2652a',
    propTheme: 'foundry',
    surfaceBias: { rock: 0.55, field: 0.45 },
    blurb: 'Kilns, cranes and long iron rails.',
  },
  {
    id: 'violet',
    name: 'Violet Dusk Fields',
    short: 'Violet',
    seedX: 2250,
    seedY: 3750,
    ground: ['#a684e0', '#bc9cf0', '#8f68cf'],
    accent: '#7d55c7',
    propTheme: 'lavender',
    surfaceBias: { field: 0.58, grass: 0.42 },
    blurb: 'Lavender rows that hum with dusk bees.',
  },
  {
    id: 'frostpine',
    name: 'Frostpine Reach',
    short: 'Frostpine',
    seedX: 4350,
    seedY: 3650,
    ground: ['#a9e2f2', '#c6f0fb', '#8ccfe4'],
    accent: '#4aa8c9',
    propTheme: 'frost',
    surfaceBias: { snow: 0.62, rock: 0.38 },
    blurb: 'Blue snow, glass ice and thin cold air.',
  },
];

export const DISTRICT_BY_ID = new Map(DISTRICTS.map((district) => [district.id, district]));

export function districtIndexById(id) {
  return DISTRICTS.findIndex((district) => district.id === id);
}
