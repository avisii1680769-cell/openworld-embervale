// The Crown Road quest chain, ambient NPC lines and region lore.
// Quest geography (targets, collectible spots) lives in config.js; this
// file is the writing: who asks, what they say, and what it pays.
export const QUESTS = [
  {
    id: 'letter',
    title: "The Mayor's Seal",
    giver: 'Mayor Odessa',
    brief: 'Deliver the wax-sealed letter to Keeper Bram at Mirrorlight Lighthouse.',
    dialogue: [
      'The tides are turning, Wren, and Keeper Bram needs word before dusk.',
      'Keep this seal dry and follow the Crown Road east to Mirror Lake.',
    ],
    done: "Odessa's crest! You've brought good news and warm company.",
    targetLabel: 'Mirrorlight Lighthouse',
    reward: 25,
    xp: 50,
  },
  {
    id: 'herbs',
    title: 'Dew of the Canopy',
    giver: 'Sister Yew',
    brief: 'Gather five luminous moonherbs from the shaded glades of Verdantwood.',
    dialogue: [
      'My lantern-balm is running thin, and the moonherbs only open beneath the old oaks.',
      'Bring back five with their silver roots intact, if you would.',
    ],
    done: 'Look at that soft blue shimmer — these will keep our hearths bright for weeks.',
    targetLabel: 'Verdantwood',
    reward: 40,
    xp: 80,
  },
  {
    id: 'beacons',
    title: 'Three Lights on the Water',
    giver: 'Keeper Bram',
    brief: 'Light the three stone beacon braziers circling Mirror Lake.',
    dialogue: [
      'Fog rolls heavy over the shallows tonight, and the fishing skiffs are still out.',
      'Take my ember-tinder and wake the three shore braziers before the stars fade.',
    ],
    done: 'Every flame reflects like gold on the water — our boats will find home easy now.',
    targetLabel: 'Mirror Lake',
    reward: 60,
    xp: 120,
  },
  {
    id: 'chart',
    title: 'Scroll of the Shifting Skies',
    giver: 'Astronomer Vela',
    brief: 'Cross the Sunscar Desert to the observatory and fetch the brass star chart.',
    dialogue: [
      'The solstice alignment is almost here, yet my oldest chart sits in the dune tower.',
      'Pack plenty of water, watch the red mesas, and bring the sky scroll safely back.',
    ],
    done: 'Not a single smudge on the parchment! Now the whole valley can read the heavens.',
    targetLabel: 'Sunscar Observatory',
    reward: 85,
    xp: 170,
  },
  {
    id: 'bell',
    title: 'Voice Above the Clouds',
    giver: 'Mayor Odessa',
    brief: 'Climb the winding trail of Frostpeak and ring the ancient summit bell.',
    dialogue: [
      'Once a year, a clear chime from the high ridge signals peace across Embervale.',
      'Wrap your cloak tight, mind the icy steps, and let the mountain sing.',
    ],
    done: 'We heard that resonant ring all the way down in the orchards — well climbed!',
    targetLabel: 'Frostpeak Summit',
    reward: 110,
    xp: 220,
  },
  {
    id: 'crystals',
    title: 'Embers of Yesterday',
    giver: 'Sister Yew',
    brief: 'Recover four glowing sun crystals from the quiet vaults of the Ashen Ruins.',
    dialogue: [
      "The festival crown needs a core that remembers the valley's earliest fires.",
      'Tread gently among the old flagstones and bring back the clearest crystals you find.',
    ],
    done: 'Warm to the touch and bright as dawn — now the crown can be forged.',
    targetLabel: 'Ashen Ruins',
    reward: 140,
    xp: 280,
  },
  {
    id: 'crown',
    title: 'Crown of Embervale',
    giver: 'Mayor Odessa',
    brief: 'Return to the Festival Plaza and light the crown to open the festival.',
    dialogue: [
      'Every corner of our valley has felt your kindness this season, Wren.',
      'Come to the plaza, set the crown upon the lantern spire, and celebrate with us!',
    ],
    done: 'Raise your cups to Embervale! May our hearths never grow cold.',
    targetLabel: 'Festival Plaza',
    reward: 200,
    xp: 400,
  },
];

export const NPC_LINES = {
  mayor: [
    'Nothing lifts the spirit quite like fresh bread and a bustling market square.',
    'Every cobblestone in Emberfall has a story, if you walk slow enough to hear it.',
    "Welcome back, neighbor — our lanterns burn brighter whenever you're in town.",
  ],
  keeper: [
    "Keep an eye on the horizon; the lake tells you tomorrow's weather before the wind does.",
    'A steady flame and a dry pair of boots are the finest treasures on earth.',
    'The gulls have been singing since sunrise — must mean calm waters ahead.',
  ],
  alchemist: [
    'Just a pinch of clover-ash and two drops of morning dew... oh, hello there!',
    "Mind the glass vials on the sill; they're steeping in afternoon sunlight.",
    'Nature leaves remedies everywhere, if you know which leaves to ask.',
  ],
  smith: [
    'Good iron takes patience, a singing hammer, and an honest fire.',
    'Need a hinge mended or a buckle polished? My anvil is always warm.',
    'Sparks are just little stars visiting the workshop for a moment.',
  ],
  fisher: [
    'The silverfin are biting near the reeds where the willow shadows fall.',
    "You haven't lived until you've shared campfire trout by a quiet shore.",
    'Patience catches more fish than the finest silk line ever could.',
  ],
  bard: [
    'Give me a warm hearth, a tuned lute, and a tale from the road!',
    'I am composing a ballad about a traveler with muddy boots and a generous heart.',
    'Listen close — even the wind through the pines hums in three-quarter time.',
  ],
  astronomer: [
    'The desert sky keeps no secrets from a patient eye.',
    'Every star over Sunscar has a name; I am only halfway through the list.',
    'Mind the telescope, dear — it is older than the town.',
  ],
};

export const REGION_LORE = {
  'Emberfall Town': 'A snug settlement where lantern-lit timber homes gather around the Festival Plaza.',
  Verdantwood: 'An ancient emerald forest whose mossy trails hum with fireflies and silver-rooted herbs.',
  'Mirror Lake': 'A tranquil expanse of glass-clear water reflecting the peaks and the white lighthouse.',
  'Sunscar Desert': "A sweeping expanse of apricot dunes and red mesas sheltering a sky-watcher's tower.",
  Frostpeak: 'A cloud-piercing ridge of crisp snow and pine, crowned by a bell heard across the valley.',
  'Ashen Ruins': 'Moss-draped remnants of an older sanctuary where sun-warmed crystals still slumber.',
};
