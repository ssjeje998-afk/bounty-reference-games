// Grows one world from a seed: a clearing with a cold fire ring at its centre, pinewood all round, a stream to
// the west, a flint scree to the east and four far grounds to the south (birch grove, peat bog, herb meadow, ash flat). Everything the other files step lives on this one object.
import { newBelt } from '../inventory/beltOfSixSlots.js';
import { TORCH_SECONDS } from '../light/torchCarriesLightWithYou.js';
import { newWeather } from '../weather/weatherFrontsByDay.js';
import { setTimeOfDay } from '../daynight/duskCountdownAndLongShadows.js';
import { newRunStats } from '../score/nightsSurvived.js';
import { CLEARING_RADIUS, WORLD_RADIUS, biomeAt, isInStream, streamCentreX } from './biomes.js';
import { seededRandom } from './seededRandom.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';
import { scatterTheFarGrounds } from '../gather/gatherFromTheFarGrounds.js';

export function newWorldFromSeed(seed) {
  const rng = seededRandom(seed);
  const world = {
    seed,
    rng,
    time: 0,
    player: { x: 1.6, z: 2.2, facing: -Math.PI / 2, moving: 0, stride: 0, health: 100, hunger: 86, warmth: 80, torchSeconds: TORCH_SECONDS, resinSeconds: ITEM_KINDS.resinTorch.burnsFor, steadyFor: 0, work: null, swing: 0, thrust: 0, hurt: 0, safeFor: 0 },
    belt: newBelt(),
    fire: { x: 0, z: 0, fuel: 0, lit: false, flare: 0 },
    pieces: [],
    trees: [],
    bushes: [],
    reeds: [],
    rocks: [],
    nodes: [],
    fishing: [],
    creatures: [],
    weather: newWeather(rng),
    light: { dark: false, darkness: 0, sources: [], casters: { segments: [], posts: [] } },
    warnings: [],
    floats: [],
    embers: [],
    puffs: [],
    sounds: [],
    placing: null,
    craftOpen: false,
    banner: null,
    night: { index: -1, waves: [], began: 0, active: false },
    stats: newRunStats(),
    camera: { distance: 19, focusX: 0, focusZ: 0, danger: 0 },
    shake: 0,
    over: null,
  };
  setTimeOfDay(world, 0, 0.1);
  scatterTrees(world);
  scatterForage(world);
  scatterTheFarGrounds(world);
  return world;
}

function scatterTrees(world) {
  const { rng } = world;
  for (let i = 0; i < 2600 && world.trees.length < 230; i += 1) {
    const angle = rng() * Math.PI * 2;
    const distance = 9 + rng() * (WORLD_RADIUS + 14 - 9);
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    const biome = biomeAt(x, z).key;
    if (biome === 'streamBank' || biome === 'flintScree') continue;
    // The clearing keeps a few lone pines; the wood closes in beyond it.
    if (distance < CLEARING_RADIUS && rng() > 0.1) continue;
    if (world.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 2.3)) continue;
    world.trees.push({ x, z, height: 4.6 + rng() * 3.4, lean: rng() * 6.28, wood: 4, felled: false, shake: 0, regrowAt: 0 });
  }
}

function scatterForage(world) {
  const { rng } = world;
  const free = (x, z, gap) => !world.trees.some((t) => Math.hypot(t.x - x, t.z - z) < gap) && Math.hypot(x, z) > 3.5;
  for (let i = 0; i < 400 && world.bushes.length < 16; i += 1) {
    const angle = rng() * Math.PI * 2;
    const distance = 5 + rng() * 22;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    if (biomeAt(x, z).key === 'streamBank' || biomeAt(x, z).key === 'flintScree' || !free(x, z, 1.6)) continue;
    if (world.bushes.some((b) => Math.hypot(b.x - x, b.z - z) < 4)) continue;
    world.bushes.push({ x, z, berries: 4, regrow: 0 });
  }
  for (let z = -30; z <= 30; z += 3.4) {
    const side = rng() < 0.5 ? -1 : 1;
    const x = streamCentreX(z) + side * (2.1 + rng() * 0.8);
    world.reeds.push({ x, z: z + rng() * 1.5, fiber: 3, regrow: 0 });
    if (world.fishing.length < 9 && rng() < 0.6) world.fishing.push({ x: streamCentreX(z + 1.7), z: z + 1.7, ripple: rng() * 6 });
  }
  for (let i = 0; i < 6; i += 1) {
    const angle = rng() * Math.PI * 2;
    world.reeds.push({ x: Math.cos(angle) * (6 + rng() * 6), z: Math.sin(angle) * (6 + rng() * 6), fiber: 3, regrow: 0 });
  }
  for (let i = 0; i < 300 && world.rocks.length < 11; i += 1) {
    const x = 25 + (rng() - 0.5) * 17;
    const z = -1 + (rng() - 0.5) * 19;
    if (biomeAt(x, z).key !== 'flintScree' || world.rocks.some((r) => Math.hypot(r.x - x, r.z - z) < 2.6)) continue;
    world.rocks.push({ x, z, flint: 3, regrow: 0, size: 0.7 + rng() * 0.6, turn: rng() * 6.28 });
  }
  // Two flint stones lie in the clearing so the first fire is within reach.
  world.rocks.push({ x: 6.5, z: -4.5, flint: 2, regrow: 0, size: 0.6, turn: 1 }, { x: -5.5, z: 6, flint: 2, regrow: 0, size: 0.55, turn: 2.2 });
  world.fishing = world.fishing.filter((spot) => isInStream(spot.x, spot.z));
}
