// A line of warning or news centred under the scroll, then gone.
import { make } from '../dom/make.js';
import { text, show, flag } from '../dom/keep.js';
import { lineOf } from './lineOf.js';

const HOLD = 2.8;

export function createWarnLine() {
  const el = make('div', 'warn');
  const line = make('b', 'warn-text');
  el.appendChild(line);
  let t = 0;
  return {
    el,
    get shown() { return t > 0; },
    update(run, view, dt) {
      for (const e of run.events) {
        const s = lineOf(e);
        if (!s) continue;
        text(line, s.toUpperCase());
        flag(el, 'news', e.type !== 'warn' && !(e.type === 'light' && !e.lit));
        t = HOLD;
      }
      t = Math.max(0, t - dt);
      show(el, t > 0);
      el.style.opacity = t > 0.5 ? '1' : String(t * 2);
    },
  };
}
