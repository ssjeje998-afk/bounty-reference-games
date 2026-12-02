// An older save is given what it never had: hands, orders, gifts and notches.
import { arriveHands } from '../hands/arrive.js';

/** The fields of the watch, empty. */
export const watchFields = () => ({ hands: [], orders: { night: 0, start: {}, list: [] }, gifts: { taken: [], offer: null }, notches: {} });

/** Bring a run of an older version up to date, in place. */
export function upgrade(run, version) {
  for (const [key, value] of Object.entries(watchFields())) if (run[key] === undefined) run[key] = value;
  if (run.version < version) {
    run.version = version;
    arriveHands(run, run.dayMark);
  }
  return run;
}
