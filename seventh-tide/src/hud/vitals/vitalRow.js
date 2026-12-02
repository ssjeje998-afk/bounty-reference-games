// One vital: picture, word, brush gauge, number.
import { make, hang } from '../dom/make.js';
import { text, flag } from '../dom/keep.js';
import { picture } from '../icons/picture.js';
import { brushGauge } from './brushGauge.js';

/** vitalRow('health', 'HEALTH', ink) -> { el, set(share, label, low) } */
export function vitalRow(id, word, ink) {
  const el = make('div', 'vital vital-' + id);
  const gauge = brushGauge(ink);
  const num = make('span', 'vital-num');
  hang(el, make('span', 'vital-pic', picture(id)), make('span', 'vital-word', word), gauge.el, num);
  return {
    el,
    set(share, label, low) {
      gauge.set(share);
      text(num, label);
      flag(el, 'low', low);
    },
  };
}
