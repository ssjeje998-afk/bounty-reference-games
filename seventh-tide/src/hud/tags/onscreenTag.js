// A threat's name slip: two lines of paper, with a pointer or a tail to its beast whenever it is not laid upon it.
import { make, hang } from '../dom/make.js';
import { text, flag, show } from '../dom/keep.js';
import { pointer, tail } from './pointer.js';

const FOLLOW = 0.3;

/** Its name and how far off it is; nothing for the one whose name already stands under the scroll. */
const named = (t) => (t.name ? t.name + ' ' + Math.round(t.dist) + ' m' : '');

export function onscreenTag() {
  const el = make('div', 'tag');
  const name = make('b', 'tag-name');
  const doing = make('span', 'tag-doing');
  const answer = make('span', 'tag-answer');
  const strip = make('div', 'tag-line');
  const point = pointer();
  const lead = tail();
  hang(strip, name, doing);
  hang(el, lead.el, strip, answer, point.el);
  const at = { id: null, x: 0, y: 0 };
  return {
    el,
    /** The slip's size for a threat: { w, h } before it is placed. */
    size(t, full) {
      const letters = named(t).length + (full ? t.doing.length : 0);
      return full ? { w: Math.max(letters * 12.6 + (t.name ? 44 : 24), (t.answer || '').length * 9.4 + 24), h: 32 + (t.answer ? 24 : 0) } : { w: letters * 10 + 18, h: 26 };
    },
    place(t, spot, body, full, w, h) {
      show(el, true);
      text(name, named(t));
      text(doing, full ? t.doing : '');
      text(answer, full && t.answer ? t.answer : '');
      flag(el, 'hot', t.hot);
      flag(el, 'open', t.open);
      flag(el, 'small', !full);
      const jump = at.id !== t.c.id ? 1 : FOLLOW;
      at.id = t.c.id;
      at.x += (spot.x - at.x) * jump;
      at.y += (spot.y - at.y) * jump;
      el.style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px) translate(-50%,-100%)';
      point.aim(spot.mode === 'above', body.cx - at.x, w);
      lead.reach(spot.mode === 'beside', body.cx - at.x, body.y0 + (body.y1 - body.y0) * 0.24 - (at.y - h / 2));
    },
    hide() { show(el, false); at.id = null; },
  };
}
