// Float decoys: a small light on the water that false lamps and tidebells go to instead of you.
import { waterLevel } from '../tide/tideTable.js';
import { groundAt } from '../world/terrain.js';
import { useSupply, supply } from '../craft/supplies.js';
import { newId } from '../world/dice.js';
import { push } from '../run/events.js';

const BURN = 7;
const THROW = 14;

/** Throw one onto the water near the aim point. */
export function floatDecoy(run, aimX, aimZ) {
  const p = run.player;
  if (!supply(run, 'decoy')) return false;
  const d = Math.hypot(aimX - p.x, aimZ - p.z) || 1;
  const k = Math.min(1, THROW / d);
  const x = p.x + (aimX - p.x) * k;
  const z = p.z + (aimZ - p.z) * k;
  if (waterLevel(run) - groundAt(x, z) < 0.35) { push(run, { type: 'warn', text: 'A decoy needs water to float on' }); return false; }
  useSupply(run, 'decoy');
  run.floats.push({ id: newId(run), x, z, fuel: BURN });
  push(run, { type: 'decoy', x, z });
  return true;
}

/** Burn and ground the floats. */
export function stepDecoys(run, hours) {
  for (let i = run.floats.length - 1; i >= 0; i--) {
    const f = run.floats[i];
    f.fuel -= hours;
    if (f.fuel <= 0 || waterLevel(run) - groundAt(f.x, f.z) < 0.1) run.floats.splice(i, 1);
  }
}

/** The nearest decoy to a point within r, or null. */
export function nearestDecoy(run, x, z, r) {
  let best = null;
  for (const f of run.floats) {
    const d = Math.hypot(f.x - x, f.z - z);
    if (d < r && (!best || d < best.d)) best = { f, d, x: f.x, z: f.z };
  }
  return best;
}

/** Sink a decoy. */
export function sinkDecoy(run, f) {
  run.floats = run.floats.filter((k) => k.id !== f.id);
  push(run, { type: 'splash', x: f.x, z: f.z, big: false });
}
