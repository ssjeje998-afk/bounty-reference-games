// Dawn, dusk and high water: what happens once a day.
import { dayOf, hourOfDay } from '../clock/dayClock.js';
import { regrow } from '../gather/regrow.js';
import { growGardens } from '../build/gardens.js';
import { settleOrders } from '../orders/settle.js';
import { dealOrders } from '../orders/deal.js';
import { dawnHands } from '../hands/upkeep.js';
import { arriveHands } from '../hands/arrive.js';
import { closeNight } from '../score/nightStats.js';
import { settleDay } from '../creatures/spawn.js';
import { highWater } from '../tide/tideTable.js';
import { DECK_Y, tileOf } from '../build/grid.js';
import { push, note } from './events.js';
import { moonName } from '../clock/moonPhase.js';

/** What the log keeps of a night besides its counts: { high, deck, met, hands, orders, dark, gift }. */
function nightTally(run, night) {
  const s = run.stats.night;
  const tile = tileOf(run, 0, 0);
  return {
    high: highWater(run, night), deck: DECK_Y[tile ? tile.deck : 0], met: { ...(s.met || {}) },
    hands: run.hands.filter((h) => h.state === 'home').length,
    orders: run.orders.night === night ? run.orders.list.filter((o) => o.state === 'done').length : 0,
    dark: s.dark || 0, gift: null,
  };
}

/** Fire the day's marks as time passes them. */
export function stepDaily(run) {
  const day = dayOf(run.t);
  const h = hourOfDay(run.t);
  if (day > run.dayMark) {
    settleOrders(run, run.dayMark);
    dawnHands(run);
    arriveHands(run, day);
    closeNight(run, run.dayMark, nightTally(run, run.dayMark));
    regrow(run, run.dayMark);
    growGardens(run);
    settleDay(run, day);
    run.dayMark = day;
    note(run, 'Dawn of day ' + day + '.');
    push(run, { type: 'dawn', day });
  }
  if (h >= 17.5 && run.duskMark < day) {
    run.duskMark = day;
    dealOrders(run, day);
    note(run, 'Dusk. ' + moonName(run.t) + ', high water ' + highWater(run, day).toFixed(1) + ' m.');
    push(run, { type: 'dusk', day });
  }
  if (h >= 23.9 && run.highMark < day) {
    run.highMark = day;
    push(run, { type: 'high', day, level: highWater(run, day) });
  }
}
