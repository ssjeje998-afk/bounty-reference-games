// Notches on the doorpost: each cut once, when its feat is first true.
import { FEATS } from './table.js';
import { push, note } from '../run/events.js';

/** Cut what has been earned. */
export function stepFeats(run) {
  for (const f of FEATS) {
    if (run.notches[f.id] !== undefined || !f.test(run)) continue;
    run.notches[f.id] = run.t;
    note(run, 'A notch: ' + f.name + '.');
    push(run, { type: 'notch', id: f.id, name: f.name });
  }
}
