// Beacon errands: on a morning with tide enough for the walk both ways, carry one tallow and three driftwood out to a dark beacon.
import { toward, rest } from './legs.js';
import { safeWalk } from './hail.js';
import * as cmd from '../run/commands.js';
import { BEACONS, beaconCost } from '../light/beaconPlaces.js';
import { hasAll, count } from '../inventory/belt.js';
import { hourOfDay } from '../clock/dayClock.js';

const LATEST = 11;
const ARRIVED = 3.2;
/** Real seconds an errand may take before the keeper gives that beacon up for the day. */
const PATIENCE = 150;

/** Fuel for one beacon on the belt, fetched from the store: true when it is there. */
function carry(run) {
  const cost = beaconCost(run);
  if (hasAll(run, cost)) return true;
  cmd.stowAll(run);
  for (const [item, n] of Object.entries(cost)) if (count(run, item) < n) cmd.fetchItem(run, item, n - count(run, item));
  return hasAll(run, cost);
}

/** The dark beacon worth the walk this morning, or null. */
function choose(run, mind) {
  const p = run.player;
  const h = hourOfDay(run.t);
  if (h < 6.3 || h > LATEST || p.health < 65 || p.hunger < 35 || !cmd.atHome(run)) return null;
  const open = Object.values(BEACONS).filter((b) => !run.beacons[b.id] && !mind.skip.has('beacon:' + b.id) && safeWalk(run, b.x, b.z, mind.reach));
  open.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  return open.length && carry(run) ? open[0] : null;
}

/** The input for a beacon errand, or null when there is none to run. Only a keeper sent on errands runs them. */
export function beaconRun(run, mind, dt) {
  if (!mind.errands) return null;
  let b = mind.beacon && !run.beacons[mind.beacon] ? BEACONS[mind.beacon] : null;
  if (!b) {
    mind.beacon = null;
    b = choose(run, mind);
    if (!b) return null;
    Object.assign(mind, { beacon: b.id, errandT: 0 });
  }
  mind.errandT += dt;
  const p = run.player;
  if (mind.errandT > PATIENCE || !hasAll(run, beaconCost(run))) { mind.skip.add('beacon:' + b.id); mind.beacon = null; return null; }
  if (Math.hypot(b.x - p.x, b.z - p.z) > ARRIVED) return toward(run, b.x, b.z, true);
  cmd.lightBeacon(run, b.id);
  mind.beacon = null;
  return rest();
}
