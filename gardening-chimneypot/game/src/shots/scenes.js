// Staged moments for the screenshots (?shot=cover|later|almanac|ledger): a real garden built by the
// game's own rules, sown on chosen days and grown through real nights, then shown at a chosen hour.
import { newGarden, cellKey, refreshSun } from '../sim/garden.js';
import { runNight } from '../sim/overnightSoil.js';
import { makeOrders } from '../sim/orders.js';
import { cropById, SEASON_DAYS } from '../sim/cropBook.js';

// What the roof holds on Summer 12: [bed, cell, crop, days grown, soil water].
const PLANTING = [
  ['A1', 0, 'runnerbean', 9.2, 0.6], ['A1', 1, 'runnerbean', 9.6, 0.62], ['A1', 2, 'runnerbean', 8.4, 0.58], ['A1', 3, 'runnerbean', 11, 0.6],
  ['A1', 4, 'carrot', 5, 0.5], ['A1', 5, 'carrot', 7, 0.48], ['A1', 6, 'beetroot', 6.5, 0.52], ['A1', 7, 'beetroot', 8, 0.5],
  ['A2', 0, 'sweetcorn', 11, 0.6], ['A2', 1, 'sunflower', 13, 0.55], ['A2', 2, 'sweetcorn', 10, 0.62], ['A2', 3, 'sunflower', 10.5, 0.5],
  ['A2', 4, 'courgette', 8, 0.7], ['A2', 5, 'chard', 7, 0.6], ['A2', 6, 'courgette', 6, 0.66], ['A2', 7, 'chard', 4.5, 0.6],
  ['A3', 0, 'aubergine', 10.5, 0.6], ['A3', 1, 'chilli', 11, 0.45], ['A3', 2, 'aubergine', 14, 0.62], ['A3', 3, 'chilli', 8, 0.44],
  ['A3', 4, 'strawberry', 10, 0.58], ['A3', 5, 'marigold', 6, 0.5], ['A3', 6, 'strawberry', 7.5, 0.6], ['A3', 7, 'nasturtium', 7, 0.45],
  ['B1', 0, 'lettuce', 6, 0.66], ['B1', 1, 'spinach', 4, 0.7], ['B1', 2, 'lettuce', 3.2, 0.64], ['B1', 3, 'spinach', 5, 0.7],
  ['B1', 4, 'radish', 4, 0.6], ['B1', 5, 'radish', 1.4, 0.62], ['B1', 6, 'scallion', 3, 0.55], ['B1', 7, 'radish', 0.2, 0.6],
  ['B2', 0, 'tomato', 12, 0.56], ['B2', 1, 'tomato', 8.6, 0.32], ['B2', 2, 'tomato', 12.4, 0.55], ['B2', 3, 'marigold', 6, 0.5],
  ['B2', 4, 'basil', 5, 0.55], ['B2', 5, 'marigold', 4.4, 0.5], ['B2', 6, 'basil', 3.2, 0.52], ['B2', 7, 'scallion', 2.2, 0.5],
  ['B3', 0, 'beetroot', 8.2, 0.55], ['B3', 1, 'cabbage', 11, 0.62], ['B3', 2, 'lettuce', 6.2, 0.6], ['B3', 3, 'cabbage', 15.2, 0.6],
  ['B3', 4, 'radish', 4.1, 0.52], ['B3', 5, 'lettuce', 2.6, 0.34], ['B3', 6, 'carrot', 7, 0.5], ['B3', 7, 'radish', 0.2, 0.5],
  ['TUB', 0, 'pumpkin', 12, 0.66], ['TUB', 1, 'courgette', 4, 0.62],
  ['P1', 0, 'basil', 5, 0.5], ['P2', 0, 'mint', 6, 0.66], ['P3', 0, 'mint', 4, 0.64], ['P4', 0, 'nasturtium', 5, 0.45],
];

export function stagedGarden(seed = 19) {
  const g = newGarden(seed);
  g.doy = SEASON_DAYS + 11; // Summer 12
  g.orders = makeOrders(seed, g.doy);
  for (const [bed, i, crop, grown, water] of PLANTING) {
    const c = g.cells[cellKey(bed, i)];
    Object.assign(c, { crop, grown: Math.min(grown, cropById[crop].days + 0.5), water, nitrogen: 0.55, wilt: water < 0.33 ? 0.4 : 0, sownDoy: g.doy - Math.ceil(grown) });
  }
  g.cells['B2:1'].log = [{ doy: g.doy, stage: 2, note: 'Staked · watered' }]; // the tomato the cover waters
  g.coins = 1386; g.tank = 86; g.can = 6; g.compost = 5; g.reputation = 2; g.ribbons = 1;
  g.crate = { radish: 6, lettuce: 2, basil: 4, courgette: 2 };
  g.picked = 41;
  g.history = [];
  for (let d = 0; d < 11; d++) g.history.push({ doy: SEASON_DAYS + d, coins: Math.round(420 + d * d * 6.8 + d * 30) });
  refreshSun(g);
  return g;
}

/** The same roof six nights later: every crop grown by the real overnight rules, waterings in between. */
export function laterGarden(seed = 19) {
  const g = stagedGarden(seed);
  let last = null;
  const DAILY = [96, 118, 142, 131, 166, 188]; // what each staged day's picking sold for
  for (let n = 0; n < 6; n++) {
    // The gardener waters every crop into its liked band each morning before the night runs.
    for (const c of Object.values(g.cells)) if (c.crop) { const [lo, hi] = cropById[c.crop].water; c.water = Math.max(c.water, (lo + hi) / 2); }
    g.coins += DAILY[n];
    last = runNight(g);
  }
  // Succession: the one-pick radishes and a lettuce were lifted and their cells sown again.
  for (const [bed, i, crop, grown] of [['B3', 4, 'carrot', 1.6], ['B3', 7, 'beetroot', 2.6], ['B1', 4, 'radish', 0.3], ['B1', 7, 'lettuce', 1.2], ['B3', 2, 'spinach', 3.4]]) {
    Object.assign(g.cells[cellKey(bed, i)], { crop, grown, picks: 0, wilt: 0, dead: false, sownDoy: g.doy - Math.ceil(grown) });
  }
  for (const c of Object.values(g.cells)) if (c.crop) { const [lo, hi] = cropById[c.crop].water; c.water = Math.max(c.water, (lo + hi) / 2 - 0.03); }
  g.can = 3; g.tank = 124;
  g.crate = { tomato: 8, radish: 9, basil: 6, courgette: 4, lettuce: 3, strawberry: 6 };
  g.picked = 77;
  g.lastSales = [
    { name: 'Tomato tart week · Café Ondine', n: 1, coins: 260 },
    { name: 'Tomato', n: 4, coins: 124 },
    { name: 'Courgette', n: 4, coins: 80 },
    { name: 'Basil', n: 6, coins: 72 },
  ];
  return { g, last };
}

export const SHOT = new URLSearchParams(location.search).get('shot');
