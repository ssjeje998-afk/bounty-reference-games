// The hold: twelve slots that only open when you stand by the punt.
import { add, stackOf } from '../inventory/belt.js';
import { puntInReach } from './board.js';
import { push } from '../run/events.js';

/** Load a belt slot into the hold. */
export function loadHold(run, slot) {
  const s = run.belt[slot];
  if (!s || !puntInReach(run)) return false;
  const hold = run.punt.hold;
  const same = hold.find((h) => h && h.id === s.id && h.n < stackOf(run, s.id));
  if (same) {
    const put = Math.min(s.n, stackOf(run, s.id) - same.n);
    same.n += put;
    s.n -= put;
    if (!s.n) run.belt[slot] = null;
  } else {
    const i = hold.indexOf(null);
    if (i < 0) return false;
    hold[i] = { id: s.id, n: s.n };
    run.belt[slot] = null;
  }
  push(run, { type: 'stow', item: s.id, hold: true });
  return true;
}

/** Take a hold slot back onto the belt. */
export function unloadHold(run, i) {
  if (!puntInReach(run)) return false;
  const h = run.punt.hold[i];
  if (!h) return false;
  h.n -= add(run, h.id, h.n);
  if (h.n <= 0) run.punt.hold[i] = null;
  return true;
}

/** Load everything that is not food or light. */
export function loadAll(run) {
  const keep = new Set(['tallow', 'poultice', 'bandage', 'salve', 'broth', 'stew', 'hardtack', 'tea']);
  let any = false;
  for (let i = 0; i < run.belt.length; i++) if (run.belt[i] && !keep.has(run.belt[i].id)) any = loadHold(run, i) || any;
  return any;
}
