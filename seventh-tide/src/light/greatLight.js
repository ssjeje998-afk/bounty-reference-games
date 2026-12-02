// The Hollin Light: fourteen metres of safe ground, as long as it is fed and its deck stays above the sea.
import { atHand, spendAtHand } from '../inventory/store.js';
import { isLampHour } from '../clock/lampHours.js';
import { waterLevel } from '../tide/tideTable.js';
import { DECK_Y, tileOf } from '../build/grid.js';
import { WEATHERS } from '../weather/kinds.js';
import { trimmed } from '../hands/lightPost.js';
import { giftOf } from '../gifts/table.js';
import { hourOfDay } from '../clock/dayClock.js';
import { tally } from '../score/nightStats.js';
import { push, warn, note } from '../run/events.js';

export const LIGHT_MAX = 16;
export const LIGHT_FEED = { tallow: 4, driftwood: 1.6, coal: 2.4 };
export const DOUSE_DEPTH = 0.8;
export const FEED_REACH = 4.6;
/** The hours the night's log counts the Light as out: 18:00 to 06:00. */
const DARK_FROM = 18;
const DARK_TO = 6;

/** Fuel an hour in a weather: storms burn a fifth more, hands at its post and the long wick burn less. */
export const burnRate = (run, weather = run.weather.now) => (WEATHERS[weather].lampDrain > 1 ? 1.2 : 1) * trimmed(run) * (1 - giftOf(run, 'longwick'));

/** Is the sea over the lamp house? */
export function isDoused(run) {
  const tile = tileOf(run, 0, 0);
  return !tile || !tile.deck || waterLevel(run) > DECK_Y[tile.deck] + DOUSE_DEPTH;
}

/** Can it burn at this moment? */
export const canBurn = (run) => run.light.hp > 0 && run.light.fuel > 0 && !isDoused(run);

/** Advance the light. */
export function stepGreatLight(run, hours) {
  const l = run.light;
  const was = l.lit;
  l.lit = isLampHour(run.t) && canBurn(run);
  const h = hourOfDay(run.t);
  if (!l.lit && (h >= DARK_FROM || h < DARK_TO)) tally(run, 'dark', hours);
  if (l.lit) {
    l.fuel = Math.max(0, l.fuel - hours * burnRate(run));
    run.stats.night.lightHours += hours;
    if (l.fuel < 2) warn(run, 'light', 'The Hollin Light has under two hours of fuel', 3);
  }
  if (was !== l.lit) {
    push(run, { type: 'light', lit: l.lit });
    if (!l.lit && isLampHour(run.t)) {
      const why = isDoused(run) ? 'the sea is over its deck' : 'no fuel';
      push(run, { type: 'warn', text: 'The Hollin Light is out: ' + why });
      note(run, 'The Light went out: ' + why + '.');
    }
  }
}

/** Feed it one tallow or driftwood. */
export function feedLight(run, item) {
  const l = run.light;
  const worth = LIGHT_FEED[item];
  if (!worth || l.hp <= 0 || l.fuel > LIGHT_MAX - worth * 0.5) return false;
  const p = run.player;
  if (Math.hypot(p.x, p.z) > FEED_REACH || !atHand(run, item)) return false;
  spendAtHand(run, { [item]: 1 });
  l.fuel = Math.min(LIGHT_MAX, l.fuel + worth);
  run.stats.total.fed += 1;
  push(run, { type: 'fuel', n: worth, light: true });
  return true;
}
