// Castaways: walk out to one by day when the tide leaves time for both ways, and bring them back at their pace.
// A keeper sent on errands walks further for them.
import { toward, rest } from './legs.js';
import { goUp } from './homePath.js';
import { hailHand } from '../run/commands.js';
import { HAIL_REACH } from '../hands/roster.js';
import { hourOfDay } from '../clock/dayClock.js';
import { secondsUntilDepth } from '../tide/turnBack.js';
import { groundAt } from '../world/terrain.js';
import { WALK } from '../body/pace.js';
import { THIGH } from '../tide/wadeSpeed.js';

const FURTHEST = 150;
const SPARE = 35;
const LATEST = 12;
const BEHIND = 5;

/** Is there time to walk to (x, z) and back before the lowest ground on the way floods? */
export function safeWalk(run, x, z, furthest = FURTHEST) {
  const far = Math.hypot(x, z);
  if (far > furthest) return false;
  let low = 9;
  for (let k = 0; k <= 1; k += 0.05) low = Math.min(low, groundAt(x * k, z * k));
  return secondsUntilDepth(run, low, THIGH) > (far * 2.3) / WALK + SPARE;
}

/** The input for fetching a castaway, or null when nobody can be fetched now. */
export function fetchHand(run, mind) {
  const p = run.player;
  const along = run.hands.find((h) => h.state === 'following');
  if (along) return leadHome(run, along);
  const h = hourOfDay(run.t);
  if (h < 6 || h > LATEST || p.health < 65 || p.hunger < 30) return null;
  const out = run.hands.find((k) => k.state === 'waiting' && !mind.skip.has(k.id) && (mind.fetching === k.id || safeWalk(run, k.x, k.z, mind.reach)));
  if (!out) return null;
  mind.fetching = out.id;
  if (Math.hypot(out.x - p.x, out.z - p.z) < HAIL_REACH - 0.4) { hailHand(run); mind.fetching = null; return rest(); }
  return toward(run, out.x, out.z, true);
}

/** Walk home no faster than the one behind. */
function leadHome(run, h) {
  const p = run.player;
  const gap = Math.hypot(h.x - p.x, h.z - p.z);
  if (gap > BEHIND && Math.hypot(h.x, h.z) > Math.hypot(p.x, p.z)) return rest();
  return Math.hypot(p.x, p.z) < 9 ? goUp(run, false) : toward(run, 0, 0);
}
