// Embervale world layout: one valley, six regions, a road net that ties
// every landmark to Emberfall Town. All coordinates are world pixels; the
// camera shows a 1280x800 window into this 5200x3800 world.

export const WORLD = { width: 5200, height: 3800 };
export const VIEW = { width: 1280, height: 800 };

export const PALETTE = {
  grass: '#7cab57',
  grassDark: '#5d8f43',
  meadow: '#93bd68',
  forestFloor: '#4c7a3e',
  sand: '#e3c98f',
  desert: '#e8cf9a',
  dune: '#d9ba7c',
  snow: '#eef3f6',
  rock: '#8d8a94',
  ash: '#9a938c',
  water: '#4d97b8',
  waterDeep: '#35779c',
  shore: '#ecd9a8',
  road: '#cbb27f',
  roadEdge: '#a98f5c',
  plaza: '#c9b18c',
  roofRed: '#b0513c',
  roofBlue: '#4a6d8c',
  roofGold: '#c98a2d',
  wallCream: '#f0e2c4',
  wallStone: '#cfc4ae',
  timber: '#7a5230',
  ink: '#2b1d10',
  gold: '#e8b64c',
  parchment: 'rgba(43, 29, 16, 0.88)',
  parchmentEdge: 'rgba(255, 226, 160, 0.55)',
};

export const REGIONS = [
  { id: 'town', name: 'Emberfall Town', x: 1050, y: 2680, radius: 620 },
  { id: 'forest', name: 'Verdantwood', x: 880, y: 1080, radius: 760 },
  { id: 'lake', name: 'Mirror Lake', x: 2650, y: 1480, radius: 820 },
  { id: 'desert', name: 'Sunscar Desert', x: 4180, y: 2720, radius: 820 },
  { id: 'peak', name: 'Frostpeak', x: 4320, y: 760, radius: 780 },
  { id: 'ruins', name: 'Ashen Ruins', x: 1980, y: 520, radius: 640 },
];

export const LAKE = { x: 2650, y: 1480, rx: 720, ry: 440 };

// Roads as polylines. The Crown Road runs town -> lake -> desert; the North
// Road runs town -> forest -> ruins -> Frostpeak. The golden quest route is
// drawn over these so the screenshots read as a traversable world.
export const ROADS = [
  // Crown Road: town east gate to the lighthouse and on to the desert.
  [[1050, 2680], [1600, 2560], [2150, 2380], [2520, 2160], [3050, 2280],
   [3600, 2480], [4180, 2720], [4520, 2380]],
  // North Road: town north gate through Verdantwood to the ruins.
  [[1050, 2680], [980, 2050], [900, 1500], [1080, 980], [1500, 700],
   [1980, 540]],
  // Peak Road: ruins east along the foothills to Frostpeak summit.
  [[1980, 540], [2650, 470], [3350, 520], [3950, 620], [4450, 640]],
  // Desert track north to the peak foothills (the long way round).
  [[4180, 2720], [4380, 2050], [4420, 1400], [4450, 900], [4450, 640]],
  // Lake shore path to the north beacon.
  [[2520, 2160], [2050, 1850], [1980, 1300], [2300, 1010], [2650, 990]],
];

export const LANDMARKS = [
  { id: 'plaza', name: 'Festival Plaza', kind: 'plaza', x: 1050, y: 2680 },
  { id: 'windmill', name: 'Ember Windmill', kind: 'windmill', x: 1420, y: 2380 },
  { id: 'lighthouse', name: 'Mirrorlight Lighthouse', kind: 'lighthouse', x: 2520, y: 2080 },
  { id: 'hut', name: "Alchemist's Hut", kind: 'hut', x: 760, y: 1280 },
  { id: 'observatory', name: 'Sunscar Observatory', kind: 'observatory', x: 4520, y: 2320 },
  { id: 'bell', name: 'Summit Bell', kind: 'bell', x: 4450, y: 620 },
  { id: 'ruinGate', name: 'Ashen Gate', kind: 'ruin', x: 1980, y: 520 },
  { id: 'dragon', name: 'Stone Wyrm', kind: 'statue', x: 3300, y: 3000 },
  { id: 'falls', name: 'Silver Falls', kind: 'falls', x: 3380, y: 1120 },
  { id: 'bridge', name: 'Crown Bridge', kind: 'bridge', x: 3050, y: 2280 },
];

// Where each quest in the chain sends the player. Quest text lives in
// quests.js; the geography lives here so both stay readable.
export const QUEST_TARGETS = {
  letter: { x: 2520, y: 2140, label: 'Mirrorlight Lighthouse' },
  herbs: { x: 880, y: 1080, label: 'Verdantwood moonherbs' },
  beacons: { x: 2650, y: 1480, label: 'Lake beacons' },
  chart: { x: 4520, y: 2380, label: 'Sunscar Observatory' },
  bell: { x: 4450, y: 660, label: 'Frostpeak summit' },
  crystals: { x: 1980, y: 560, label: 'Ashen Ruins' },
  crown: { x: 1050, y: 2680, label: 'Festival Plaza' },
};

export const BEACONS = [
  { x: 1980, y: 1560, name: 'West Beacon' },
  { x: 2650, y: 990, name: 'North Beacon' },
  { x: 3340, y: 1560, name: 'East Beacon' },
];

export const HERB_SPOTS = [
  { x: 640, y: 900 }, { x: 980, y: 820 }, { x: 1180, y: 1180 },
  { x: 700, y: 1420 }, { x: 1080, y: 1480 },
];

export const CRYSTAL_SPOTS = [
  { x: 1780, y: 420 }, { x: 2180, y: 400 }, { x: 1880, y: 680 },
  { x: 2120, y: 660 },
];

export const NPC_HOME = [
  { id: 'mayor', name: 'Mayor Odessa', role: 'mayor', x: 1010, y: 2620, color: '#8c4a6d' },
  { id: 'keeper', name: 'Keeper Bram', role: 'keeper', x: 2470, y: 2160, color: '#4a6d8c' },
  { id: 'alchemist', name: 'Sister Yew', role: 'alchemist', x: 800, y: 1340, color: '#4c7a3e' },
  { id: 'smith', name: 'Smith Corin', role: 'smith', x: 1230, y: 2760, color: '#7a5230' },
  { id: 'fisher', name: 'Fisher Alba', role: 'fisher', x: 2320, y: 2020, color: '#35779c' },
  { id: 'bard', name: 'Bard Fenwick', role: 'bard', x: 1120, y: 2580, color: '#c98a2d' },
  { id: 'astronomer', name: 'Astronomer Vela', role: 'astronomer', x: 4480, y: 2400, color: '#5b4a8c' },
];

export const PLAYER_START = { x: 1050, y: 2780 };
// One full day/night cycle every six minutes of play.
export const DAY_LENGTH_SECONDS = 360;
