// Page three: walls of every height, a gate, a cheap roof, the hearth, and the things that keep watch.

export function wallAndWatchRecipes() {
  return WALLS_AND_WATCH;
}

const WALLS_AND_WATCH = [
  { builds: 'lowwall', short: 'LOW WALL', vs: 'NO LANE', ink: '#f6f1e4' },
  { builds: 'wattle', short: 'WATTLE', vs: 'vs SOOTHOUND', ink: '#c9c2d6' },
  { builds: 'palisade', short: 'PALISADE', vs: 'BRUNT-PROOF', ink: '#ff8a7a' },
  { builds: 'gate', short: 'GATE', vs: 'YOUR WAY OUT', ink: '#f6f1e4' },
  { builds: 'thatch', short: 'THATCH', vs: 'vs HUSHWING', ink: '#a9d0ff' },
  { builds: 'hearthring', short: 'HEARTH', vs: 'SAVES FUEL', ink: '#ffb347' },
  { builds: 'watchplatform', short: 'PLATFORM', vs: 'vs FOG', ink: '#d6c8ff' },
  { builds: 'bellline', short: 'BELL LINE', vs: 'vs LIEWOOD', ink: '#c9f08a' },
  { builds: 'scarecrow', short: 'SCARECROW', vs: 'vs STOCKSTILL', ink: '#d9d9e6' },
];
