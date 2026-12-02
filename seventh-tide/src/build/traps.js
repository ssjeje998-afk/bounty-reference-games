// What the flood fills: eel traps, crab pots and weirs, and the salt rack that the sun fills.
import { TILE, gridOf } from './grid.js';
import { daylight, hourOfDay } from '../clock/dayClock.js';

const CATCH = {
  eeltrap: { hours: 3.5, most: 3, item: () => 'eel' },
  crabpot: { hours: 4.5, most: 2, item: () => 'crabmeat' },
  weir: { hours: 4, most: 3, item: (tile) => (tile.turn % 2 ? 'eel' : 'dulse') },
};

/** Is this ground piece one that gives something? */
export const catches = (id) => !!CATCH[id] || id === 'garden';

/** What it would give now. */
export const catchItem = (tile) => tile.stockItem || (CATCH[tile.ground] ? CATCH[tile.ground].item(tile) : 'samphire');

/** Fill a trap while the water stands over it. */
export function fillTrap(tile, depth, hours) {
  const c = CATCH[tile.ground];
  if (!c || depth < 0.5 || tile.stock >= c.most) return;
  tile.cure += hours;
  if (tile.cure < c.hours) return;
  tile.cure = 0;
  tile.turn = (tile.turn || 0) + 1;
  if (!tile.stock) tile.stockItem = c.item(tile);
  tile.stock += 1;
}

/** Dry brine in the sun; heat doubles it, rain stops it. */
export function drySalt(run, tile, hours) {
  const sun = daylight(run.t);
  if (sun < 0.5 || run.weather.rain > 0.2 || tile.stock >= 4) return;
  const h = hourOfDay(run.t);
  tile.cure += hours * sun * (run.weather.now === 'heat' ? 2 : 1) * (h > 10 && h < 16 ? 1.3 : 1);
  if (tile.cure < 2.6) return;
  tile.cure = 0;
  tile.stock += 1;
  tile.stockItem = 'salt';
}

/** Is there a weir close enough to slow a swimmer here? */
export function weirHolds(run, x, z) {
  if (!run.placed.weir) return false;
  const gx = gridOf(x);
  const gz = gridOf(z);
  for (let i = -2; i <= 2; i++) {
    for (let j = -2; j <= 2; j++) {
      const t = run.tiles[gx + i + ',' + (gz + j)];
      if (t && t.ground === 'weir' && Math.hypot((gx + i) * TILE - x, (gz + j) * TILE - z) < 5) return true;
    }
  }
  return false;
}
