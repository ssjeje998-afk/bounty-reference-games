// The work in hand: a ring that fills over the keeper while something is being made.
import { make, hang } from '../dom/make.js';
import { text, show, style } from '../dom/keep.js';
import { recipeById } from '../../craft/book.js';

export function createMakingRing() {
  const el = make('div', 'use making');
  const ring = make('b', 'use-key', '');
  const word = make('span', 'use-word');
  hang(el, ring, word);
  return {
    el,
    update(run, view) {
      const m = run.making;
      const at = m ? view.project(run.player.x, run.player.y + 2.4, run.player.z) : null;
      show(el, !!m && at.on);
      if (!m) return;
      text(word, 'MAKING ' + ((recipeById[m.id] || {}).name || m.id).toUpperCase());
      style(ring, '--hold', Math.min(1, m.t / m.dur).toFixed(2));
      el.style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px) translate(-50%,-100%)';
    },
  };
}
