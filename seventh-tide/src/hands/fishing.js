// The nets post: while the flood stands over the flats, a fish into the store every few hours.
import { WORK } from './roster.js';
import { effort } from './lightPost.js';
import { waterLevel, tideState } from '../tide/tideTable.js';
import { storeRoom } from '../inventory/store.js';
import { push } from '../run/events.js';

/** The flats are under at this level, and there is something to fish. */
export const FLOOD_OVER = -0.6;

/** What the tide brings: eels on the flood (salted if there is salt), crab at high water, clams on the ebb. */
function catchNow(run) {
  const { label } = tideState(run);
  if (label === 'HIGH WATER') return 'crabmeat';
  if (label === 'EBBING') return 'clam';
  if (!run.store.salt) return 'eel';
  run.store.salt -= 1;
  return 'saltfish';
}

/** Fish for `hours`; returns the pose. */
export function fish(run, h, hours) {
  if (waterLevel(run) < FLOOD_OVER) return 'idle';
  h.work += hours * effort(h);
  const every = h.id === 'dunn' ? WORK.nets.best : WORK.nets.hours;
  if (h.work < every) return 'haul';
  h.work -= every;
  const item = catchNow(run);
  if ((run.store[item] || 0) >= storeRoom(run)) return 'haul';
  run.store[item] = (run.store[item] || 0) + 1;
  push(run, { type: 'hand', id: h.id, what: 'fish', item });
  return 'haul';
}
