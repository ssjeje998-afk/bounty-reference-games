// A run the keeper has really played: every step by the rules, from the first dawn to the dawn after a given night.
import { newRun } from '../run/newRun.js';
import { stepRun } from '../run/stepRun.js';
import { createKeeper } from '../keeper/createKeeper.js';

/** keptUntil(seed, night) -> the run as the keeper left it (or as the tide ended it) */
export function keptUntil(seed, night, skill = 0.85) {
  const run = newRun({ seed, mode: 'working' });
  const keeper = createKeeper({ skill });
  while (!run.over && run.dayMark <= night) {
    const input = keeper.input(run, 1 / 60);
    run.events.length = 0;
    stepRun(run, input, 1 / 60);
  }
  run.events.length = 0;
  return run;
}
