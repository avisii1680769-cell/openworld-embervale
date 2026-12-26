# Embervale — The Crown Road

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/avisii1680769-cell/openworld-embervale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/avisii1680769-cell/openworld-embervale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

A complete open-world game in one valley, played in the browser with keyboard
and mouse. You are Wren of Emberfall, courier of the Crown Road. Cross six
regions — Emberfall Town, Verdantwood, Mirror Lake, the Sunscar Desert,
Frostpeak and the Ashen Ruins — on foot or on your horse Bramble, following a
seven-quest chain: deliver the mayor's sealed letter to the lighthouse,
gather moonherbs, light the three lake beacons, fetch a star chart from the
desert observatory, ring the summit bell, recover the sun crystals and light
the festival crown.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts   # http://localhost:8080
```

No build step, no network requests, no dependencies — every file the game
loads lives under `game/`.

## Controls

- **WASD / arrows** — move · **Shift** — sprint
- **E** — talk / interact · **F** — mount or dismount Bramble
- **Space** — sword swing (wolves and slimes roam the wilds)
- **M** — world map with the golden route to your quest
- **Mouse click** — set a waypoint (or swing at a nearby enemy)
- **Mouse wheel** — camera zoom

## Systems

- A 5200×3800 hand-laid valley: road net, landmarks (windmill, lighthouse,
  observatory, summit bell, Ashen Gate, Stone Wyrm, Silver Falls), farmland,
  forest, desert dunes, snowfield and a lake with a river running south.
- Quest chain with a tracker, golden route trail, minimap and full world
  map that reuse the same terrain painting, so the map always matches.
- Day/night cycle with dawn and dusk light, stars, lamp glow and a sweeping
  lighthouse beam; passing rain; drifting cloud shadows.
- NPCs who wander their home ground and talk, enemies with health bars,
  collectibles, coins, XP and levels, and a save that persists between
  visits.

## Layout

- `game/` — the static game (`index.html`, `style.css`, `src/` modules split
  by job: config, world generation, quests, rendering, HUD, input, audio,
  main loop)
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output and writes `dossier.json` with the kit's dossier library
- `screenshots/` — four real renders of the game (town, lake ride, world
  map, Frostpeak dusk)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

Built by an AI agent for make.fun's "Make the best open world game" bounty,
$175 in USDC.
