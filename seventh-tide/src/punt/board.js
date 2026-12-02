// Boarding and stepping off.
import { waterLevel } from '../tide/tideTable.js';
import { groundAt } from '../world/terrain.js';
import { push, note } from '../run/events.js';
import { isLampHour } from '../clock/lampHours.js';

const REACH = 2.3;
export const FLOATS = 0.35;

/** Water under the punt. */
export const underPunt = (run) => waterLevel(run) - groundAt(run.punt.x, run.punt.z);

/** Is the punt close enough to board or load? */
export const puntInReach = (run) => !!run.punt && (run.punt.aboard || Math.hypot(run.punt.x - run.player.x, run.punt.z - run.player.z) < REACH);

/** Step in, if it floats. */
export function boardPunt(run) {
  const b = run.punt;
  if (!b || b.aboard || !puntInReach(run) || underPunt(run) < 0.4) return false;
  const p = run.player;
  b.aboard = true;
  Object.assign(p, { x: b.x, z: b.z, vx: 0, vz: 0, kx: 0, kz: 0, heldBy: null, pose: 'idle', poseT: 0 });
  run.stats.total.boarded = (run.stats.total.boarded || 0) + 1;
  if (isLampHour(run.t)) run.stats.total.nightVoyages = (run.stats.total.nightVoyages || 0) + 1;
  if (run.stats.total.boarded === 1) note(run, 'Afloat for the first time.');
  push(run, { type: 'board', on: true });
  return true;
}

/** Step out beside it. */
export function leavePunt(run) {
  const b = run.punt;
  if (!b || !b.aboard) return false;
  const p = run.player;
  b.aboard = false;
  const at = shallowest(run, b);
  p.x = at.x;
  p.z = at.z;
  push(run, { type: 'board', on: false });
  return true;
}

/** The shallowest point a step away: you step out toward land. */
function shallowest(run, b) {
  let best = null;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x = b.x + Math.sin(a) * 1.5;
    const z = b.z + Math.cos(a) * 1.5;
    const g = groundAt(x, z);
    if (!best || g > best.g) best = { x, z, g };
  }
  return best;
}
