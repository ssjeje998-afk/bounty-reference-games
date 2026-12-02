// The Light on the bill: how long it burns tonight, and how long it would after one more of each fuel.
import { burnRate, LIGHT_FEED, LIGHT_MAX, DOUSE_DEPTH, FEED_REACH } from '../light/greatLight.js';
import { weatherOfWatch, watchAt } from '../weather/plan.js';
import { levelAt, highWater } from '../tide/tideTable.js';
import { surgeAtNight } from '../weather/surge.js';
import { LAMPS_UP } from '../clock/lampHours.js';
import { DECK_Y, tileOf } from '../build/grid.js';
import { atHand } from '../inventory/store.js';
import { DAWN, timeOf, hourOfNight } from './nightClock.js';

const STEP = 0.05;

/** The hour (18..30, so 26.33 is 02:20) at which a Light with this much fuel goes dark; 30 when it sees dawn. */
export function burnsTill(run, night, fuel = run.light.fuel) {
  const tile = tileOf(run, 0, 0);
  const top = DECK_Y[tile ? tile.deck : 0] + DOUSE_DEPTH;
  const surge = surgeAtNight(run.seed, night);
  let left = run.light.hp > 0 ? fuel : 0;
  for (let h = Math.max(LAMPS_UP, hourOfNight(run, night)); h < DAWN; h += STEP) {
    const t = timeOf(night, h);
    left -= burnRate(run, weatherOfWatch(run.seed, watchAt(t))) * STEP;
    if (left <= 0 || levelAt(t, surge) > top) return h;
  }
  return DAWN;
}

/** Does the sea put the Light out tonight, whatever it is fed? */
export function seaDouses(run, night) {
  const tile = tileOf(run, 0, 0);
  return highWater(run, night) > DECK_Y[tile ? tile.deck : 0] + DOUSE_DEPTH;
}

/** { fuel, burnsTill, dark, sea, rate, near, feeds: [{ item, n, adds, till, ok }] }, the fuels that help most first. */
export function lightBill(run, night) {
  const l = run.light;
  const till = burnsTill(run, night);
  const near = Math.hypot(run.player.x, run.player.z) <= FEED_REACH;
  const feeds = Object.keys(LIGHT_FEED).filter((item) => atHand(run, item) > 0).map((item) => {
    const adds = Math.min(LIGHT_FEED[item], LIGHT_MAX - l.fuel);
    return { item, n: atHand(run, item), adds, till: burnsTill(run, night, l.fuel + adds), ok: near && l.hp > 0 && l.fuel <= LIGHT_MAX - LIGHT_FEED[item] * 0.5 };
  });
  feeds.sort((a, b) => b.adds - a.adds);
  return { fuel: l.fuel, burnsTill: till, dark: till < DAWN, sea: seaDouses(run, night), rate: burnRate(run), near, feeds };
}
