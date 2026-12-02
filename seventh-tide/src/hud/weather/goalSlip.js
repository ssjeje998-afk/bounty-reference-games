// Under the weather: the next thing to do today, at dusk the watch to be set, by night the watch itself and its orders.
import { slip } from '../dom/slip.js';
import { make, hang } from '../dom/make.js';
import { text, html } from '../dom/keep.js';
import { seal } from '../dom/seal.js';
import { hourOfDay } from '../../clock/dayClock.js';
import { goals, nextGoal } from '../../goals/arc.js';
import { nightWatch } from '../../goals/nightWatch.js';
import { KEYS } from '../keys.js';
import { createOrderBoxes } from './orderBoxes.js';

const DUSK = [16.8, 18.5];

const isDusk = (run) => !run.over && hourOfDay(run.t) >= DUSK[0] && hourOfDay(run.t) < DUSK[1];

export function createGoalSlip() {
  const { el, body } = slip('goal', { w: 296, h: 52, seed: 13 });
  const stamp = make('span', 'goal-stamp');
  const line = make('span', 'goal-line');
  const boxes = createOrderBoxes();
  hang(body, stamp, line, boxes.el);
  let wait = 0;

  /** [what the seal says, what the line says] */
  function says(run, watch) {
    if (isDusk(run)) return [KEYS.watch, KEYS.watch + ': set the watch'];
    if (watch) return [watch.hours + 'h', watch.text];
    const items = goals(run).items;
    return [items.filter((i) => i.done).length + '/' + items.length, nextGoal(run)];
  }

  return {
    el,
    update(run, view, dt) {
      wait -= dt;
      if (wait > 0) return;
      wait = 0.25;
      const watch = nightWatch(run);
      const [mark, words] = says(run, watch);
      html(stamp, seal(mark, 36));
      text(line, words);
      boxes.update(run, !!watch && !isDusk(run));
    },
  };
}
