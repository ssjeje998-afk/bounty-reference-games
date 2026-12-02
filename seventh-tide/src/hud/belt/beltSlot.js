// One slot of the belt: picture, count, key.
import { make, hang } from '../dom/make.js';
import { html, text, flag } from '../dom/keep.js';
import { picture } from '../icons/picture.js';

export function beltSlot(i) {
  const el = make('div', 'belt-slot');
  const pic = make('span', 'belt-pic');
  const num = make('b', 'belt-num');
  hang(el, pic, num, make('span', 'belt-key', String(i + 1)));
  let last = '';
  let bump = 0;
  return {
    el,
    set(s, dt) {
      const key = s ? s.id + s.n : '';
      if (key !== last && s) bump = 0.35;
      last = key;
      bump = Math.max(0, bump - dt);
      html(pic, s ? picture(s.id) : '');
      text(num, s ? '×' + s.n : '');
      flag(el, 'empty', !s);
      flag(el, 'bump', bump > 0);
    },
  };
}
