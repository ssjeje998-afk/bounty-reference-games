// A keeper who plays the game by its own rules: the title screen's player, the dawn report's, and the test bot.
import { rest, toward } from './legs.js';
import { evade } from './evade.js';
import { spear, harpoonShot } from './spear.js';
import { tend } from './mealTime.js';
import { dayWork } from './dayWork.js';
import { homeWork } from './homeWork.js';
import { fetchHand } from './hail.js';
import { beaconRun } from './beacons.js';
import { watchWork } from './watchWork.js';
import { guardPost } from './guardPost.js';
import { goUp } from './homePath.js';
import { hourOfDay, dayOf } from '../clock/dayClock.js';
import { turnBack } from '../tide/turnBack.js';
import { atHome } from '../inventory/store.js';

const MARGIN = 20;

/** How far a keeper sent on errands will walk for a castaway or a beacon. */
const ERRAND_REACH = 215;

/**
 * createKeeper({ skill, errands }) -> { input(run, dt) }: one step's input; crafting, building and eating go through
 * run/commands.js. skill is the share of telegraphs it sees in time (a careful person is about 0.6). errands: it also
 * carries fuel out to the dark beacons and walks as far as the Old Pier for a castaway (the tests' keeper does not).
 */
export function createKeeper({ skill = 0.85, errands = false } = {}) {
  const mind = { day: 0, trips: 0, mode: 'out', skip: new Set(), hold: 0, target: null, think: 0, skill, errands, reach: errands ? ERRAND_REACH : undefined };
  return { mind, input: (run, dt) => decide(run, dt, mind) };
}

function decide(run, dt, mind) {
  if (run.over) return rest();
  if (mind.day !== dayOf(run.t)) Object.assign(mind, { day: dayOf(run.t), trips: 0, mode: 'out', skip: new Set(), target: null, fetching: null, beacon: null });
  tend(run);
  const move = evade(run, mind.skill) || spear(run) || harpoonShot(run);
  if (move) return move;
  const h = hourOfDay(run.t);
  const daytime = h >= 6.1 && h < 17.4;
  const tide = turnBack(run);
  if (!daytime || tide.margin < MARGIN || run.player.health < 30) mind.mode = 'home';
  const fetching = daytime && run.player.health >= 30 && tide.margin > MARGIN / 2 ? fetchHand(run, mind) || beaconRun(run, mind, dt) : null;
  if (fetching) return fetching;
  if (mind.mode === 'out') return dayWork(run, dt, mind) || goHome(run, mind, tide);
  return atHomeOr(run, dt, mind, daytime, h, tide);
}

function goHome(run, mind, tide) {
  mind.mode = 'home';
  return goUp(run, tide.margin < 40);
}

function atHomeOr(run, dt, mind, daytime, h, tide) {
  const p = run.player;
  mind.think -= dt;
  if (atHome(run) && mind.think <= 0) { homeWork(run); watchWork(run); mind.think = 0.35; }
  const post = guardPost(run);
  if (post && p.onDeck) return toward(run, post[0], post[1]);
  const settled = p.onDeck && Math.hypot(p.x - 1, p.z - 1) < 1.6;
  if (settled && daytime && h < 15.2 && p.health > 45 && mind.trips < 4) { mind.mode = 'out'; mind.trips += 1; mind.target = null; }
  return settled ? rest() : goUp(run, tide.margin < 30);
}
