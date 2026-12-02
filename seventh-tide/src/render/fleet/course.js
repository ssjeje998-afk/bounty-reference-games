// Where the salt fleet is: in from the sea at the channel's eastern mouth, up the Black Channel to the reach below the Hollin Light, from the seventh dawn of a kept run.
import * as THREE from 'three';
import { CHANNEL } from '../../world/channel.js';
import { FLEET_AT } from '../../goals/ending.js';
import { HOURS_PER_SECOND } from '../../clock/dayClock.js';

/** How many boats; the first leads under the red sail. */
export const BOATS = 6;
// The channel from its eastern mouth, past the Light, to the bend beyond it.
const ROUTE = new THREE.CatmullRomCurve3(CHANNEL.slice(0, 6).map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
const LONG = ROUTE.getLength();

/** Metres along the route at which the channel comes nearest the Light. */
function nearestTheLight() {
  let best = 0;
  let near = Infinity;
  const p = new THREE.Vector3();
  for (let i = 0; i <= 400; i++) {
    ROUTE.getPointAt(i / 400, p);
    const d = Math.hypot(p.x, p.z);
    if (d < near) { near = d; best = (i / 400) * LONG; }
  }
  return best;
}

// They come in company: the red-sailed lead alone, two pairs abreast, and one astern; [rank, metres to the side of the deep line].
const STATIONS = [[0, 0], [1, -3.1], [1, 3.1], [2, -3.1], [2, 3.1], [3, 0.4]];
// Metres along the route: where the lead brings up (a little past the point nearest the Light, so the fleet lies below it),
// how far out it is at dawn, a boat's length and a little between ranks, and how fast they come.
const MOORS = nearestTheLight() + 4;
const OUT = 55;
const RANK = 13.5;
const SPEED = 80;
// How long the fleet stays in the reach, in hours from the seventh dawn.
const STAYS = 30;

/** Hours since the seventh dawn that the fleet is seen at, or null when there is no fleet (not yet, a lost run, or gone again). */
export function fleetHours(run, overFor = 0) {
  if (run.over) return run.over.won ? Math.max(0, run.t - FLEET_AT) + overFor * HOURS_PER_SECOND : null;
  const h = run.t - FLEET_AT;
  return h >= 0 && h < STAYS ? h : null;
}

const at = new THREE.Vector3();
const ahead = new THREE.Vector3();

/** boatAt(i, hours, out) -> out { x, z, yaw, way (0 lying to .. 1 under full sail), moored (hours since it brought up, or -1) } */
export function boatAt(i, hours, out = {}) {
  const [rank, aside] = STATIONS[i % STATIONS.length];
  const home = MOORS - rank * RANK;
  const run = home - OUT + SPEED * hours;
  const s = Math.min(home, run);
  const u = Math.max(0, Math.min(1, s / LONG));
  ROUTE.getPointAt(u, at);
  ROUTE.getTangentAt(u, ahead);
  out.x = at.x + ahead.z * aside;
  out.z = at.z - ahead.x * aside;
  out.yaw = Math.atan2(ahead.x, ahead.z);
  out.way = Math.max(0, Math.min(1, (home - run) / 6));
  out.moored = run >= home ? (run - home) / SPEED : -1;
  return out;
}
