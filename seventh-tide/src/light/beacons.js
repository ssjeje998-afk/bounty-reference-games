// Lighting a beacon: carry the fuel out and back inside one tide, or bring it by boat on the flood.
import { BEACONS, beaconCost } from './beaconPlaces.js';
import { isLampHour } from '../clock/lampHours.js';
import { hasAll, take } from '../inventory/belt.js';
import { push, note } from '../run/events.js';

/** The beacon within reach that is still dark, or null. */
export function beaconInReach(run) {
  const p = run.player;
  const reach = run.punt && run.punt.aboard ? 8 : 4;
  for (const b of Object.values(BEACONS)) {
    if (!run.beacons[b.id] && Math.hypot(p.x - b.x, p.z - b.z) < reach) return b;
  }
  return null;
}

/** Light a beacon. */
export function lightBeacon(run, id) {
  const b = beaconInReach(run);
  const cost = beaconCost(run);
  if (!b || (id && b.id !== id) || !hasAll(run, cost)) return false;
  for (const [item, n] of Object.entries(cost)) take(run, item, n);
  run.beacons[b.id] = true;
  if (isLampHour(run.t)) run.stats.total.nightBeacons = (run.stats.total.nightBeacons || 0) + 1;
  note(run, b.name + ' is lit: ' + b.gift + '.');
  push(run, { type: 'beacon', id: b.id, text: b.name + ' lit: ' + b.gift });
  return true;
}
