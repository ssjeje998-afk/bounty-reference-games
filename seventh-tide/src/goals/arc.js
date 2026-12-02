// Today's page of the almanac: a title and the things to do, each done or not.
import { DAYS } from './days.js';
import { dayOf } from '../clock/dayClock.js';

/** { day, title, items: [{ text, done }] }. A goal once met stays met. */
export function goals(run) {
  const day = dayOf(run.t);
  if (day > 7) return { day, title: 'Tide after tide', items: [{ text: 'Keep the Light another night', done: false }] };
  const page = DAYS[day - 1];
  return { day, title: page.title, items: page.items.map(([text], i) => ({ text, done: !!run.met[day + '-' + i] })) };
}

/** Mark goals met; checked a few times a second. */
export function stepGoals(run) {
  const day = dayOf(run.t);
  if (day > 7) return;
  DAYS[day - 1].items.forEach(([text, test], i) => {
    const key = day + '-' + i;
    if (run.met[key] || !test(run)) return;
    run.met[key] = true;
    run.events.push({ type: 'goal', text });
  });
}

/** The next thing to do, in one line. */
export function nextGoal(run) {
  const g = goals(run);
  const open = g.items.find((i) => !i.done);
  return open ? open.text : 'All done: be ready for the flood';
}
