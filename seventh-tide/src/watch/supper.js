// Supper on the bill: what hunger will be at dawn, and after one of each thing there is to eat.
import { ITEMS, FOODS } from '../inventory/items.js';
import { atHand } from '../inventory/store.js';
import { fillOf } from '../inventory/eat.js';
import { hungerRate } from '../body/hunger.js';
import { DAWN, hourOfNight } from './nightClock.js';

const WATCHING = 0.2;

/** { hunger, atDawn, feeds: [{ item, n, fills, after }] }, what fits the hunger best first. */
export function supperBill(run, night) {
  const p = run.player;
  const hours = Math.max(0, DAWN - hourOfNight(run, night));
  const lost = hungerRate(run, WATCHING) * hours;
  const left = (hunger) => Math.max(0, Math.min(100, hunger) - lost);
  const feeds = FOODS.filter((item) => atHand(run, item) > 0).map((item) => {
    const fills = fillOf(run, ITEMS[item]);
    return { item, n: atHand(run, item), fills, after: left(p.hunger + fills) };
  });
  const waste = (f) => Math.max(0, p.hunger + f.fills - 100) - f.fills * 0.5 + (f.item === 'tallow' ? 20 : 0);
  feeds.sort((a, b) => waste(a) - waste(b));
  return { hunger: p.hunger, atDawn: left(p.hunger), feeds };
}
