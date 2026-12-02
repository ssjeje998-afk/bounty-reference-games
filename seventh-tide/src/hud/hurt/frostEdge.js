// Cold as frost ferns growing in from the corners.
import { make } from '../dom/make.js';
import { style } from '../dom/keep.js';

const FERN = 'M0 0 L150 120 M18 14 L26 52 M18 14 L58 20 M44 35 L50 84 M44 35 L92 42 M72 58 L78 110 M72 58 L124 64 M100 80 L104 124 M100 80 L148 86';

export function createFrostEdge() {
  const el = make('div', 'frost');
  el.innerHTML = [0, 1, 2, 3].map((i) => '<svg class="fern fern' + i + '" viewBox="0 0 160 140"><path d="' + FERN + '"/></svg>').join('');
  return {
    el,
    update(run) {
      style(el, 'opacity', Math.max(0, Math.min(1, (34 - run.player.warmth) / 26)).toFixed(2));
    },
  };
}
