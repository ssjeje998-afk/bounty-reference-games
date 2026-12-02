// The score is nights survived. Everything else the run summary shows is counted here as it happens.

export function scoreOfRun(stats) {
  return stats.nights * 100 + stats.creaturesDriven * 10 + (stats.stiltsTurned + stats.bruntsStopped) * 15 + stats.piecesBuilt * 5 + Math.round(stats.secondsBought / 4);
}

export function newRunStats() {
  return {
    nights: 0, woodChopped: 0, woodBurned: 0, piecesBuilt: 0, piecesBurned: 0, toolsBurned: 0, secondsBought: 0,
    piecesKnockedDown: 0, creaturesDriven: 0, mealsEaten: 0, foodStolen: 0, firesLit: 0, hitsTaken: 0, lanesOpened: 0, diedOf: '',
    stiltsTurned: 0, bruntsStopped: 0, choicesMade: 0, cleanHits: 0,
    foodPreserved: 0, medicineUsed: 0, trapCatches: 0, cleanNights: 0, hitsAtDusk: 0,
    // What this run has touched, by kind: the feats and the run summary count these.
    gathered: {}, crafted: {}, built: {}, met: {}, countered: {}, biomes: {}, weathers: {}, feats: [],
  };
}

/** Called at each dawn: the night is counted and the best run is kept for the title screen. */
export function countTheNight(world) {
  world.stats.nights += 1;
  if (world.stats.hitsTaken === world.stats.hitsAtDusk) world.stats.cleanNights += 1;
  try {
    const best = Number(localStorage.getItem(BEST_KEY) ?? 0);
    if (world.stats.nights > best) localStorage.setItem(BEST_KEY, String(world.stats.nights));
  } catch { /* private mode: the run still counts */ }
}

const BEST_KEY = 'umbrawright.bestNights';

export function bestNights() {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0);
  } catch {
    return 0;
  }
}

/** The lines of the run summary on the death screen, each a true count from this run. */
export function runSummaryLines(stats) {
  return [
    ['NIGHTS SURVIVED', stats.nights],
    ['WOOD CHOPPED', stats.woodChopped],
    ['WOOD FED TO THE FIRE', stats.woodBurned],
    ['PIECES BUILT', stats.piecesBuilt],
    ['SHADOW LANES OPENED', stats.lanesOpened],
    ['BUILT THINGS BURNED FOR LIGHT', stats.piecesBurned + stats.toolsBurned],
    ['SECONDS OF LIGHT BOUGHT THAT WAY', stats.secondsBought],
    ['CREATURES DRIVEN OFF', stats.creaturesDriven],
    ['STILTS TURNED, BRUNTS STOPPED', stats.stiltsTurned + stats.bruntsStopped],
    ['FOOD STOLEN FROM YOU', stats.foodStolen],
    ['KINDS MET  /  COUNTERS USED', `${count(stats.met)}  /  ${count(stats.countered)}`],
    ['RECIPES MADE  /  PIECES BUILT (KINDS)', `${count(stats.crafted)}  /  ${count(stats.built)}`],
  ];
}

const count = (set) => Object.keys(set ?? {}).length;

/** The run remembers each kind of thing it has gathered, made, built, met and countered. */
export function noteGathered(world, item) {
  world.stats.gathered[item] = (world.stats.gathered[item] ?? 0) + 1;
}

export function noteCrafted(world, key) {
  world.stats.crafted[key] = (world.stats.crafted[key] ?? 0) + 1;
}

export function noteBuilt(world, kind) {
  world.stats.built[kind] = (world.stats.built[kind] ?? 0) + 1;
}

export function noteMet(world, kind) {
  world.stats.met[kind] = 1;
}

/** Called wherever a creature's own counter works on it. */
export function noteCountered(world, kind) {
  world.stats.countered[kind] = (world.stats.countered[kind] ?? 0) + 1;
}
