// The punt when nobody is watching it: floating, grounding, leaking, sinking.
import { underPunt, FLOATS } from './board.js';
import { push, warn, note } from '../run/events.js';

/** Advance the punt. */
export function stepPunt(run) {
  const b = run.punt;
  if (!b) return;
  const was = b.afloat;
  b.afloat = underPunt(run) >= FLOATS;
  if (was !== b.afloat) push(run, { type: b.afloat ? 'floated' : 'grounded', x: b.x, z: b.z });
  if (b.hp > 0) return;
  for (const s of b.hold) if (s) run.drops.push({ id: 'p' + run.tick + s.id, item: s.id, n: s.n, x: b.x, z: b.z, y: 0, born: run.t });
  push(run, { type: 'sunk', x: b.x, z: b.z });
  note(run, 'The punt is gone.');
  run.punt = null;
}

/** Hurt the punt; a creature that cannot reach you can still reach the boards you stand on. */
export function hurtPunt(run, n, by) {
  const b = run.punt;
  if (!b) return;
  b.hp = Math.max(0, b.hp - n);
  warn(run, 'punt', 'The punt is taking blows: ' + Math.ceil(b.hp) + ' left', 1.5);
  push(run, { type: 'puntHurt', n: Math.round(n), by, x: b.x, z: b.z });
}

/** Caulk it with pitch or a plank. */
export function caulk(run, plankTaken) {
  if (!run.punt || run.punt.hp >= 70 || !plankTaken) return false;
  run.punt.hp = Math.min(70, run.punt.hp + 30);
  push(run, { type: 'repaired', punt: true });
  return true;
}
