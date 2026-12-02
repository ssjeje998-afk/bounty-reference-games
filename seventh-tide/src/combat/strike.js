// A creature's blow on the player, after its telegraph: a dodge avoids it, plates and a shield blunt it.
import { hurt } from '../body/health.js';
import { isSafe } from './dodge.js';
import { inShape } from './reach.js';
import { throughArmour } from './guard.js';
import { strikeHands } from '../hands/hurt.js';
import { push } from '../run/events.js';

/** Bring a telegraphed shape down. Returns 'hit' | 'dodged' | 'missed'. */
export function strikePlayer(run, c, shape, n, shove = 3) {
  const p = run.player;
  push(run, { type: 'strike', kind: c.kind, x: shape.x, z: shape.z, r: shape.r });
  strikeHands(run, c, shape, n);
  if (run.over || p.pose === 'dead') return 'missed';
  if (!inShape(shape, p.x, p.z, 0.3)) return 'missed';
  if (isSafe(run)) {
    push(run, { type: 'dodge', saved: true, kind: c.kind });
    run.stats.night.dodged += 1;
    return 'dodged';
  }
  hurt(run, n * throughArmour(run, c.x, c.z), c.kind);
  const d = Math.hypot(p.x - c.x, p.z - c.z) || 1;
  p.kx += ((p.x - c.x) / d) * shove;
  p.kz += ((p.z - c.z) / d) * shove;
  return 'hit';
}
