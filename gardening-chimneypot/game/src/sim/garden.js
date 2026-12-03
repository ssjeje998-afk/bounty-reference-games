// The garden's state and everything the gardener can do in a day: water, sow, pick, compost, refill the
// can at the rain butts. Each act costs minutes and energy; the day ends when you sleep or at 20:00.
import { BEDS, cellCount, cellPos, bedById } from './layout.js';
import { CROPS, cropById, stageOf, SEASON_DAYS } from './cropBook.js';
import { makeYear } from './calendar.js';
import { sunHours } from './sunPath.js';
import { makeOrders } from './orders.js';
import { priceToday } from './market.js';

export const CAN_MAX = 10; // pours
export const POUR = 0.26; // soil moisture one pour adds to a cell
export const LITRES_PER_POUR = 1.5;
export const TANK_MAX = 160;

export function cellKey(bedId, cell) { return `${bedId}:${cell}`; }

export function newGarden(seed = 7) {
  const g = {
    seed, doy: SEASON_DAYS, hour: 6, coins: 420, ribbons: 0, reputation: 0,
    energy: { now: 24, max: 24 }, can: CAN_MAX, tank: 118, compost: 6,
    tool: 'can', seedSel: 'tomato',
    pouch: { radish: 8, lettuce: 6, basil: 6, tomato: 4, marigold: 4, courgette: 3, pumpkin: 2, carrot: 6, beetroot: 4, sunflower: 3, runnerbean: 4, chilli: 3 },
    crate: {}, picked: 0, sold: 0, daySales: [], lastSales: [],
    cells: {}, year: makeYear(seed), orders: [], history: [], log: [], toasts: [],
  };
  for (const bed of BEDS) {
    for (let i = 0; i < cellCount(bed); i++) {
      g.cells[cellKey(bed.id, i)] = { bed: bed.id, i, crop: null, grown: 0, water: 0.45, nitrogen: 0.6, wilt: 0, picks: 0, dead: false, sownDoy: -1 };
    }
  }
  g.orders = makeOrders(seed, g.doy);
  refreshSun(g);
  return g;
}

/** Sun hours for every cell today (the clock tower and the Gasworks block cast real shade). */
export function refreshSun(g) {
  for (const c of Object.values(g.cells)) {
    const p = cellPos(bedById[c.bed], c.i);
    const s = sunHours({ x: p.x, y: p.y + 0.35, z: p.z }, g.doy);
    c.sun = s.hours; c.shade = s.shade;
  }
}

export const today = (g) => g.year[g.doy];
export const stage = (c) => (c.crop ? stageOf(cropById[c.crop], c.grown) : -1);

function spend(g, minutes, energy) {
  g.hour = Math.min(20, g.hour + minutes / 60);
  g.energy.now = Math.max(0, g.energy.now - energy);
}

function toast(g, key, text, tone) { g.toasts.push({ key, text, tone, born: performance.now?.() ?? 0 }); }

export function waterCell(g, key) {
  const c = g.cells[key];
  if (g.can <= 0) return { ok: false, why: 'The can is empty: refill it at the rain butts (R)' };
  g.can -= 1;
  const before = c.water;
  c.water = Math.min(1, c.water + POUR);
  c.wilt = Math.max(0, c.wilt - 0.35);
  spend(g, 4, 0.5);
  toast(g, key, `+${Math.round((c.water - before) * 100)}% water`, 'water');
  return { ok: true };
}

export function refillCan(g) {
  const need = (CAN_MAX - g.can) * LITRES_PER_POUR;
  const take = Math.min(need, g.tank);
  g.tank -= take;
  g.can += Math.floor(take / LITRES_PER_POUR);
  spend(g, 3, 0.5);
  return { ok: take > 0, why: take > 0 ? '' : 'The rain butts are dry' };
}

export function sowCell(g, key, cropId = g.seedSel) {
  const c = g.cells[key], crop = cropById[cropId];
  if (c.crop) return { ok: false, why: 'Something is growing there' };
  if (!g.pouch[cropId]) return { ok: false, why: `No ${crop.name} seed left` };
  const season = Math.floor(g.doy / SEASON_DAYS);
  if (!crop.seasons.includes(season)) return { ok: false, why: `${crop.name} is not sown in this season` };
  g.pouch[cropId] -= 1;
  Object.assign(c, { crop: cropId, grown: 0, picks: 0, wilt: 0, dead: false, sownDoy: g.doy });
  spend(g, 8, 1);
  toast(g, key, `Sown: ${crop.name}`, 'grow');
  return { ok: true };
}

export function pickCell(g, key) {
  const c = g.cells[key];
  if (!c.crop) return { ok: false, why: 'Nothing to pick' };
  const crop = cropById[c.crop];
  if (c.dead) { c.crop = null; spend(g, 4, 0.5); g.compost += 1; return { ok: true }; }
  if (stage(c) < 4) return { ok: false, why: `${crop.name} ripens in ${Math.ceil(crop.days - c.grown)} days` };
  g.crate[c.crop] = (g.crate[c.crop] ?? 0) + crop.yield;
  g.picked += crop.yield;
  toast(g, key, `+${crop.yield} ${crop.name}`, 'grow');
  c.picks += 1;
  if (crop.regrow > 0) {
    c.grown = crop.days - crop.regrow;
    (c.log ??= []).push({ doy: g.doy, stage: stage(c), note: `Picked · again in ${crop.regrow} d` });
  } else { c.crop = null; c.grown = 0; c.log = []; }
  spend(g, 5, 1);
  return { ok: true };
}

export function compostCell(g, key) {
  const c = g.cells[key];
  if (g.compost <= 0) return { ok: false, why: 'The compost bin is empty' };
  g.compost -= 1;
  c.nitrogen = Math.min(1, c.nitrogen + 0.3);
  spend(g, 6, 1.5);
  toast(g, key, '+30% nitrogen', 'grow');
  return { ok: true };
}

/** Sell the crate to the café hatch (market Saturdays pay half again). Orders are filled first. */
export function sellCrate(g) {
  let coins = 0;
  const day = today(g);
  for (const [id, n] of Object.entries(g.crate)) {
    if (!n) continue;
    const got = n * priceToday(g, id, day);
    coins += got;
    g.daySales.push({ name: cropById[id].name, n, coins: got });
    g.sold += n;
    g.crate[id] = 0;
  }
  g.coins += coins;
  return { ok: coins > 0, coins };
}

export function deliverOrder(g, order) {
  if (order.state !== 'open') return { ok: false };
  if (!order.items.every((it) => (g.crate[it.id] ?? 0) >= it.want)) return { ok: false, why: 'The crate is short' };
  for (const it of order.items) g.crate[it.id] -= it.want;
  g.coins += order.reward;
  g.daySales.push({ name: `${order.note} · ${order.from}`, n: 1, coins: order.reward });
  g.reputation += 1;
  order.state = 'done';
  return { ok: true, coins: order.reward };
}

export function buySeed(g, cropId, n = 1) {
  const crop = cropById[cropId], cost = crop.seed * n;
  if (g.coins < cost) return { ok: false, why: 'Not enough coins' };
  g.coins -= cost;
  g.pouch[cropId] = (g.pouch[cropId] ?? 0) + n;
  return { ok: true };
}

export { CROPS };
