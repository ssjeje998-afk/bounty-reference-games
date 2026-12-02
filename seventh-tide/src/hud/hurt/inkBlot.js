// Damage as ink thrown on the corners of the print.
import { make } from '../dom/make.js';
import { style } from '../dom/keep.js';

const BLOT = 'M0 0 L178 0 Q150 8 136 5 Q120 2 112 20 Q108 30 98 14 Q88 4 80 26 Q74 48 64 40 Q50 30 46 58 Q44 84 32 74 Q20 70 24 104 Q24 128 10 118 Q6 150 0 176 Z M150 26 a7 7 0 1 0 .1 0 Z M104 48 a5 5 0 1 0 .1 0 Z M62 80 a8 6 0 1 0 .1 0 Z M36 132 a5 6 0 1 0 .1 0 Z M124 66 a3 3 0 1 0 .1 0 Z';

export function createInkBlot() {
  const el = make('div', 'hurt');
  el.innerHTML = [0, 1, 2, 3].map((i) => '<svg class="blot blot' + i + '" viewBox="0 0 180 176" preserveAspectRatio="none"><path d="' + BLOT + '"/></svg>').join('');
  let level = 0;
  return {
    el,
    update(run, view, dt) {
      for (const e of run.events) if (e.type === 'hurt') level = Math.min(1, level + 0.35 + (e.n || 0) / 60);
      level = Math.max(0, level - dt * 0.9);
      const low = run.player.health < 25 ? 0.5 + Math.sin(performance.now() / 260) * 0.12 : 0;
      style(el, 'opacity', Math.max(level, low).toFixed(2));
    },
  };
}
