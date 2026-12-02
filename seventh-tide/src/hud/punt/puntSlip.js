// Left, only when aboard: the punt's hull and hold, the water under it and when it grounds.
import { slip } from '../dom/slip.js';
import { make, hang } from '../dom/make.js';
import { text, flag, show } from '../dom/keep.js';
import { metres, hoursText } from '../dom/figures.js';
import { picture } from '../icons/picture.js';
import { puntRead } from '../read/puntRead.js';

export function createPuntSlip() {
  const { el, body } = slip('punt', { w: 262, h: 92, seed: 47 });
  const hull = make('b', 'punt-hull');
  const hold = make('b', 'punt-hold');
  const under = make('b', 'punt-under');
  const when = make('b', 'punt-when');
  hang(body, make('span', 'punt-pic', picture('punt')), hang(make('div', 'punt-words'), hull, hold, under, when));
  show(el, false);
  return {
    el,
    update(run) {
      const r = puntRead(run);
      show(el, !!r);
      if (!r) return;
      text(hull, 'HULL ' + r.hull);
      text(hold, 'HOLD ' + r.used + '/' + r.room);
      text(under, metres(r.under) + ' under you');
      text(when, r.under < 0.35 ? 'AGROUND' : r.hours === null ? 'floats all night' : 'grounds in ' + hoursText(r.hours));
      flag(hull, 'bad', r.hull < 35);
      flag(when, 'bad', r.under < 0.35 || (r.hours !== null && r.hours < 1));
    },
  };
}
