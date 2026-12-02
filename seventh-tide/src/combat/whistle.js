// The whistle: stags come to it, hounds look for whatever is behind them.
import { setMode } from '../creatures/mind.js';
import { push, warn } from '../run/events.js';

const REST = 22;
const CARRY = 42;

/** Seconds until it can be blown again. */
export const whistleRest = (run) => Math.max(0, run.whistleT || 0);

/** Blow it. */
export function blowWhistle(run) {
  if (!run.gear.whistle) return false;
  if (whistleRest(run) > 0) { warn(run, 'whistle', 'No breath for the whistle yet', 0.3); return false; }
  run.whistleT = REST;
  const p = run.player;
  for (const c of run.creatures) {
    const d = Math.hypot(c.x - p.x, c.z - p.z);
    if (c.mode === 'dead' || d > CARRY) continue;
    if (c.kind === 'ebbstag') { c.called = 7; setMode(c, 'stalk'); }
    if (c.kind === 'brinehound' && d < 26) { c.tell = null; c.mode = 'stagger'; c.modeT = 0; c.stagger = 3; c.yaw += Math.PI; }
  }
  push(run, { type: 'whistle', x: p.x, z: p.z });
  return true;
}

/** Get breath back. */
export function stepWhistle(run, dt) {
  if (run.whistleT > 0) run.whistleT -= dt;
}
