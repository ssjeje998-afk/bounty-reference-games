// The eighteen orders a night can be given. test(run, start) tells how one stands; keeps: done at dawn if never failed;
// atDawn: decided by how things are at dawn.
import { nightCounts } from '../creatures/nightPlan.js';
import { dayOf } from '../clock/dayClock.js';
import { isLampHour } from '../clock/lampHours.js';
import { RADIUS } from '../light/lampList.js';
import { litBeacons } from './start.js';

const kills = (run, kind) => run.stats.total.kinds[kind] || 0;
const due = (run, kind) => nightCounts(run, dayOf(run.t))[kind] || 0;
const when = (done) => (done ? 'done' : 'open');
const unless = (failed) => (failed ? 'failed' : 'open');
const afloat = (run) => !!(run.punt && run.punt.aboard);
const always = () => true;
const home = (run) => run.hands.some((h) => h.state === 'home');

export const ORDERS = [
  { id: 'lit', text: 'Never let the Light go dark', keeps: true, fits: always, test: (r) => unless(isLampHour(r.t) && !r.light.lit) },
  { id: 'unhurt', text: 'Take no wound before dawn', keeps: true, fits: always, test: (r, s) => unless(r.stats.total.damage > s.damage + 0.5) },
  { id: 'whole', text: 'Lose nothing you have built', keeps: true, fits: always, test: (r, s) => unless(r.stats.night.lost > s.lost) },
  { id: 'near', text: 'Stay inside the Light till dawn', keeps: true, fits: always, test: (r) => unless(Math.hypot(r.player.x, r.player.z) > RADIUS.light) },
  { id: 'dry', text: 'Keep your feet dry till dawn', keeps: true, fits: always, test: (r) => unless(r.player.depth > 0.35 && !afloat(r)) },
  { id: 'feet', text: 'Keep every hand on its feet', keeps: true, fits: home, test: (r, s) => unless((r.stats.night.handsDown || 0) > s.down) },
  { id: 'fuel', text: 'See dawn with 4 hours of fuel', fits: always, test: () => 'open', atDawn: (r) => r.light.fuel >= 4 },
  { id: 'warm', text: 'See dawn with warmth over 60', fits: always, test: () => 'open', atDawn: (r) => r.player.warmth > 60 },
  { id: 'full', text: 'See dawn with hunger over 60', fits: always, test: () => 'open', atDawn: (r) => r.player.hunger > 60 },
  { id: 'struck', text: 'Strike down 3 beasts', fits: (r) => dayOf(r.t) > 1, test: (r, s) => when(r.stats.total.struck - s.struck >= 3) },
  { id: 'hounds', text: 'Strike down 2 brinehounds', fits: (r) => due(r, 'brinehound') >= 2, test: (r, s) => when(kills(r, 'brinehound') - s.hounds >= 2) },
  { id: 'crab', text: 'Strike down a rakecrab', fits: (r) => due(r, 'rakecrab') > 0, test: (r, s) => when(kills(r, 'rakecrab') > s.crabs) },
  { id: 'lamp', text: 'Put out a false lamp', fits: (r) => due(r, 'falselamp') > 0, test: (r, s) => when(kills(r, 'falselamp') > s.lamps) },
  { id: 'dodge', text: 'Dodge 2 blows', fits: (r) => dayOf(r.t) > 1, test: (r, s) => when(r.stats.night.dodged - s.dodged >= 2) },
  { id: 'feed', text: 'Feed the Light 3 times', fits: (r) => r.light.fuel < 12, test: (r, s) => when(r.stats.total.fed - s.fed >= 3) },
  { id: 'make', text: 'Make 2 things tonight', fits: always, test: (r, s) => when(r.stats.total.crafted - s.crafted >= 2) },
  { id: 'build', text: 'Put up a piece tonight', fits: always, test: (r, s) => when(r.stats.total.built > s.built) },
  { id: 'beacon', text: 'Light a beacon by boat tonight', fits: (r) => !!r.punt && litBeacons(r) < 3, bars: ['near'], test: (r, s) => when(litBeacons(r) > s.beacons) },
];
export const orderById = Object.fromEntries(ORDERS.map((o) => [o.id, o]));
