// A won run for the end screen: the keeper, sent on its errands, plays every step by the rules from the first dawn to the fleet.
import { newRun } from '../run/newRun.js';
import { stepRun } from '../run/stepRun.js';
import { createKeeper } from '../keeper/createKeeper.js';

/** The seed whose log is chosen for the shot: every beacon lit, all three hands home, mixed grades, the undertow struck down. */
export const WON_SEED = 15;
const DT = 1 / 60;
const LAST = 7 * 24 + 1;

/** wonRun(seed) -> the run as the seventh dawn left it (run.over.won when the keeper held; it does for WON_SEED). */
export function wonRun(seed = WON_SEED, skill = 0.8) {
  const run = newRun({ seed, mode: 'working' });
  const keeper = createKeeper({ skill, errands: true });
  while (!run.over && run.t < LAST) {
    const input = keeper.input(run, DT);
    run.events.length = 0;
    stepRun(run, input, DT);
  }
  run.events.length = 0;
  return run;
}
