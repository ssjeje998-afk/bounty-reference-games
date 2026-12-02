// Bottom right: a choice that spends one thing to save another, with both sides priced.
import { slip } from '../dom/slip.js';
import { make, hang } from '../dom/make.js';
import { text, show } from '../dom/keep.js';
import { KEYS } from '../keys.js';
import { tradeOff } from '../../run/choice.js';

const side = (key) => {
  const el = make('div', 'choice-side');
  const what = make('span', 'choice-what');
  hang(el, make('b', 'choice-key', key), what);
  return { el, what };
};

export function createChoiceSlip() {
  const { el, body } = slip('choice', { w: 322, h: 114, seed: 31 });
  const title = make('b', 'choice-title');
  const a = side(KEYS.choiceA);
  const b = side(KEYS.choiceB);
  hang(body, title, a.el, b.el);
  let up = false;
  return {
    el,
    get shown() { return up; },
    update(run) {
      const c = tradeOff(run);
      up = !!c;
      show(el, up);
      if (!c) return;
      text(title, c.text);
      text(a.what, c.a.label + '  ' + c.a.effect);
      text(b.what, c.b.label + '  ' + c.b.effect);
    },
  };
}
