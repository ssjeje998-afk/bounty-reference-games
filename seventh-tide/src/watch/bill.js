// The watch bill: everything a keeper can know of one night on one page of plain data. The screen only draws it.
//
// Every hour on it (from, to, now, sea[].h, crestAt, weather, light.burnsTill, feeds[].till, arrivals[].hour) is on one
// clock that counts on past midnight: 18 is dusk, 24 midnight, 26.33 is 02:20, 30 dawn. watch/nightClock.js has hourText(h).
import { dayOf } from '../clock/dayClock.js';
import { moonName } from '../clock/moonPhase.js';
import { levelAt, highWater } from '../tide/tideTable.js';
import { surgeAtNight } from '../weather/surge.js';
import { weatherOfWatch } from '../weather/plan.js';
import { WEATHERS } from '../weather/kinds.js';
import { DECK_Y, tileOf } from '../build/grid.js';
import { lampHours } from '../light/lampFuel.js';
import { handById, postById } from '../hands/roster.js';
import { placeById } from '../world/places.js';
import { lightBill } from './lightBill.js';
import { supperBill } from './supper.js';
import { arrivals } from './arrivals.js';
import { DUSK, DAWN, timeOf, hourOfNight } from './nightClock.js';

export const REWARD = 'two done: a gift at dawn';
const POINTS = 25;
const CREST = 24;

/** The watch bill of a night: the one under way, or the one that is coming. */
export function watchBill(run, night = dayOf(run.t)) {
  const now = hourOfNight(run, night);
  const high = highWater(run, night);
  const tile = tileOf(run, 0, 0);
  const deck = DECK_Y[tile ? tile.deck : 0];
  const light = lightBill(run, night);
  const lamp = { fuel: run.player.lampFuel, hours: lampHours(run) };
  return {
    night, moon: moonName(timeOf(night, DUSK)), from: DUSK, to: DAWN, now,
    sea: seaCurve(run, night), high, crestAt: CREST, deck, dryBy: deck - high,
    weather: weatherBands(run, night), light, lamp, supper: supperBill(run, night),
    arrivals: arrivals(run, night, { light, lamp, now }), hands: handRows(run),
    orders: run.orders.night === night ? run.orders.list.map(({ text, state }) => ({ text, state })) : [],
    reward: REWARD, gifts: run.gifts.taken.length, notches: Object.keys(run.notches).length,
  };
}

function seaCurve(run, night) {
  const surge = surgeAtNight(run.seed, night);
  return Array.from({ length: POINTS }, (_, i) => {
    const h = DUSK + ((DAWN - DUSK) * i) / (POINTS - 1);
    return { h, y: levelAt(timeOf(night, h), surge) };
  });
}

function weatherBands(run, night) {
  const kinds = [0, 1].map((i) => weatherOfWatch(run.seed, (night - 1) * 4 + 2 + i));
  const band = (from, to, kind) => ({ from, to, kind, name: WEATHERS[kind].name, effect: WEATHERS[kind].effect });
  return kinds[0] === kinds[1] ? [band(DUSK, DAWN, kinds[0])] : [band(DUSK, CREST, kinds[0]), band(CREST, DAWN, kinds[1])];
}

/** Every hand met or waiting: { id, name, trade, state, post, postName, does, fed, hp, best, where, found }. */
function handRows(run) {
  return run.hands.map((h) => {
    const who = handById[h.id];
    const post = postById[h.post];
    return { id: h.id, name: who.name, trade: who.trade, state: h.state, post: h.post, postName: post.name, does: post.does, fed: h.fed, hp: h.hp, best: who.best, where: placeById[who.place].name, found: who.found };
  });
}
