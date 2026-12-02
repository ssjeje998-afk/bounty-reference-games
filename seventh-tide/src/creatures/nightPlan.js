// Who comes on which night, and when: dealt from the seed, heavier every night, lighter for lit beacons.
import { rng, seedOf } from '../world/hash.js';
import { modeOf } from '../body/difficulty.js';

export const NIGHTS = [
  { longshank: 1, brinehound: 2 },
  { longshank: 1, brinehound: 4, falselamp: 1, ropefish: 1 },
  { longshank: 1, brinehound: 4, rakecrab: 1, tidebell: 3 },
  { longshank: 2, brinehound: 4, rakecrab: 2, falselamp: 1, hermit: 1, keener: 1 },
  { longshank: 2, brinehound: 5, rakecrab: 2, falselamp: 1, tidebell: 3, ropefish: 1, moonmoth: 1 },
  { longshank: 2, brinehound: 5, rakecrab: 2, falselamp: 2, hermit: 1, ropefish: 1, moonmoth: 1, keener: 1 },
  { longshank: 2, brinehound: 5, rakecrab: 2, falselamp: 1, tidebell: 4, moonmoth: 1, undertow: 1 },
];
const FIRST = { longshank: 19, brinehound: 20.4, falselamp: 21.2, rakecrab: 21.8, undertow: 22, ropefish: 20.2, tidebell: 20.9, hermit: 22.5, moonmoth: 19.8, keener: 20.6 };
const PACKS = new Set(['brinehound', 'tidebell']);
const SINGLE = new Set(['undertow', 'ropefish', 'hermit', 'moonmoth', 'keener']);

/** The night's counts by kind, beacons and mode applied. */
export function nightCounts(run, night) {
  const lap = Math.floor((night - 1) / 7);
  const base = NIGHTS[(night - 1) % 7];
  const out = {};
  for (const [kind, n] of Object.entries(base)) {
    let k = SINGLE.has(kind) ? n : Math.max(1, Math.round((n + lap) * modeOf(run).spawn));
    if (kind === 'longshank' && run.beacons.chapel) k -= 1;
    if (kind === 'brinehound' && run.beacons.wreck) k -= 1;
    if (k > 0) out[kind] = k;
  }
  return out;
}

/** [{ key, kind, n, hour }]: hour counts on past midnight (25 = 01:00). Packs arrive whole. */
export function nightPlan(run, night) {
  const roll = rng(seedOf('night', run.seed * 23 + night));
  const plan = [];
  for (const [kind, n] of Object.entries(nightCounts(run, night))) {
    if (PACKS.has(kind)) plan.push({ key: night + kind, kind, n, hour: FIRST[kind] + roll() * 1.2 });
    else for (let i = 0; i < n; i++) plan.push({ key: night + kind + i, kind, n: 1, hour: FIRST[kind] + roll() * 1.2 + i * 1.7 });
  }
  return plan;
}
