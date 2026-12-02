// Read everything the tide scroll prints: the day's curve, the next high water, and what it means for the deck.
import { dayOf, hourOfDay } from '../../clock/dayClock.js';
import { tideState, levelAt, highWater, tableHigh } from '../../tide/tideTable.js';
import { deckTop } from './deckRead.js';

/** tideRead(run) -> { day, hour, level, label, rising, high, inHours, deck, dryBy } */
export function tideRead(run) {
  const s = tideState(run);
  const deck = deckTop(run);
  const day = dayOf(run.t);
  return { day, hour: hourOfDay(run.t), level: s.level, label: s.label, rising: s.rising, high: s.high, inHours: s.hoursToHigh, deck, dryBy: deck === null ? null : deck - s.high };
}

/** The 24 h curve of a day, 06:00 to 06:00, as [hours since dawn, level]. */
export function tideCurve(run, day, steps = 48) {
  const surge = highWater(run, day) - tableHigh(day);
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const h = (i / steps) * 24;
    out.push([h, levelAt((day - 1) * 24 + Math.min(h, 23.99), h < 1 ? 0 : surge)]);
  }
  return out;
}

/** The sea's level at an hour after dawn of a day, with that night's surge. */
export function levelOn(run, day, h) {
  return levelAt((day - 1) * 24 + Math.min(h, 23.99), highWater(run, day) - tableHigh(day));
}
