// Hitstop: a heavy blow holds the world for a few hundredths of a second.
import { push } from '../run/events.js';

/** Ask for a hold. */
export function hitstop(run, s) {
  run.hold = Math.max(run.hold, s);
  push(run, { type: 'hitstop', s });
}
