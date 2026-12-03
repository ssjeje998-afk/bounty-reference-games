// What happens on the roof between sleeping and waking: the soil keeps what you poured, loses what the
// sun and wind took, gains the night's rain; the rain butts fill from the gutters; every crop grows by
// how well its water, sun and nitrogen suited it; tender crops die in a frost.
import { cropById, stageOf, SEASON_DAYS } from './cropBook.js';
import { refreshSun, stage, TANK_MAX } from './garden.js';
import { makeOrders } from './orders.js';
import { BEDS } from './layout.js';

const GUTTER_LITRES_PER_MM = 6; // the neighbour's roof drains into our butts

/** Water a cell loses in a day: sun, heat, wind, and what the plant drinks. */
export function dailyLoss(c, day) {
  const crop = c.crop ? cropById[c.crop] : null;
  const drink = crop ? 0.03 + 0.025 * stageOf(crop, c.grown) : 0;
  const heat = day.weather === 'heat' ? 0.1 : day.temp > 24 ? 0.04 : 0;
  const wind = day.weather === 'wind' ? 0.05 : 0;
  return 0.06 + 0.012 * (c.sun ?? 6) + heat + wind + drink;
}

/** How well a crop grew today, 0..1.25, and the reason that held it back. */
export function growthFactor(g, c) {
  const crop = cropById[c.crop];
  const [lo, hi] = crop.water;
  let water = 1, why = '';
  if (c.water < lo) { water = Math.max(0, 1 - (lo - c.water) * 3.5); why = 'thirsty'; }
  else if (c.water > hi) { water = 0.7; why = 'waterlogged'; }
  const [sLo, sHi] = crop.sun;
  let sun = c.sun >= sHi ? 1 : c.sun >= sLo ? 0.8 : 0.4;
  if (c.sun < sLo && !why) why = 'too shaded';
  if (crop.sun[1] <= 5 && c.sun > 8.5) { sun = 0.75; why = why || 'bolting in full sun'; }
  const nitrogen = 0.6 + 0.4 * Math.min(1, c.nitrogen / 0.45);
  if (c.nitrogen < 0.25 && !why) why = 'hungry soil';
  let bonus = 0;
  if (crop.id === 'tomato' && neighbours(g, c).some((n) => n.crop === 'marigold')) bonus = 0.1;
  return { f: water * sun * nitrogen * (1 + bonus), why };
}

export function neighbours(g, c) {
  const out = [];
  for (const d of [-1, 1, -4, 4]) {
    const n = g.cells[`${c.bed}:${c.i + d}`];
    if (n && !(Math.abs(d) === 1 && Math.floor((c.i + d) / 4) !== Math.floor(c.i / 4))) out.push(n);
  }
  return out;
}

/** Runs the night and returns the ledger of what changed. */
export function runNight(g) {
  const day = g.year[g.doy];
  const next = g.year[Math.min(g.year.length - 1, g.doy + 1)];
  const ledger = { doy: g.doy, grew: [], died: [], waterBefore: 0, waterAfter: 0, rainLitres: 0, thirsty: 0, ripe: 0 };
  const cells = Object.values(g.cells);
  ledger.waterBefore = avg(cells.map((c) => c.water));
  for (const c of cells) {
    // Growth answers to the water the plant had today; then the soil loses the day's sun and wind,
    // drinks the night's rain, and wakes with what is left.
    const grow = c.crop && !c.dead ? growthFactor(g, c) : null;
    c.water = Math.min(1, Math.max(0, c.water - dailyLoss(c, day) + next.rainMm * 0.035));
    if (!grow) continue;
    const crop = cropById[c.crop];
    const before = stage(c);
    const { f, why } = grow;
    c.grown = Math.min(crop.days + 2, c.grown + f);
    c.nitrogen = Math.max(0, Math.min(1, c.nitrogen + crop.feed * 0.025));
    c.wilt = why === 'thirsty' ? Math.min(1, c.wilt + 0.35) : Math.max(0, c.wilt - 0.2);
    if (why === 'thirsty') ledger.thirsty += 1;
    if (crop.tender && next.weather === 'frost') { c.dead = true; c.wilt = 1; ledger.died.push(c); }
    const after = stage(c);
    if (after > before) {
      ledger.grew.push({ id: crop.id, name: crop.name, from: before, to: after, bed: c.bed });
      (c.log ??= []).push({ doy: g.doy + 1, stage: after });
    }
    if (after === 4) ledger.ripe += 1;
  }
  ledger.waterAfter = avg(cells.map((c) => c.water));
  ledger.rainLitres = Math.min(TANK_MAX - g.tank, next.rainMm * GUTTER_LITRES_PER_MM);
  g.tank += ledger.rainLitres;
  g.history.push({ doy: g.doy, coins: g.coins });
  g.lastSales = g.daySales; g.daySales = [];
  for (const o of g.orders) if (o.state === 'open' && o.dueDoy <= g.doy) o.state = 'late';
  g.doy += 1; g.hour = 6;
  g.energy.now = g.energy.max;
  if (g.doy % 7 === 0) g.orders.push(...makeOrders(g.seed + g.doy, g.doy));
  if (g.doy % SEASON_DAYS === 0) g.ribbons += g.reputation >= 3 ? 1 : 0;
  refreshSun(g);
  return ledger;
}

function avg(list) { return list.reduce((a, b) => a + b, 0) / Math.max(1, list.length); }

export const bedIds = BEDS.map((b) => b.id);
