// The use key and a castaway: bring them home.
import { handAt, hailHand } from '../hands/commands.js';
import { handById } from '../hands/roster.js';

/** What E would do with a castaway here, or null. */
export function handUse(run) {
  const h = handAt(run);
  if (!h) return null;
  const { name } = handById[h.id];
  return { kind: 'hand', id: h.id, x: h.x, y: h.y + 2.2, z: h.z, verb: 'Bring', label: name + ' home', text: 'BRING ' + name.toUpperCase() + ' HOME' };
}

export { hailHand };
