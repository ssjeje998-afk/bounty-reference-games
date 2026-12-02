// The use key and the punt: board it, step off it, or be told it is aground.
import { puntInReach, underPunt, boardPunt, leavePunt } from '../punt/board.js';
import { waterLevel } from '../tide/tideTable.js';

/** What E would do with the punt now, or null. */
export function puntUse(run) {
  if (!puntInReach(run)) return null;
  const b = run.punt;
  const at = { kind: 'punt', id: 'punt', x: b.x, y: waterLevel(run) + 1, z: b.z };
  if (b.aboard) return { ...at, verb: 'Step off', label: 'the punt' };
  if (underPunt(run) < 0.4) return { ...at, verb: 'Aground:', label: 'the punt waits for the flood', idle: true };
  return { ...at, verb: 'Board', label: 'the punt' };
}

/** Do it. */
export const usePunt = (run) => (run.punt.aboard ? leavePunt(run) : boardPunt(run));
