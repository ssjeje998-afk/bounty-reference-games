// A short bar of life over every wounded beast in sight; the undertow's is on its own slip.
import { make } from '../dom/make.js';
import { show, style } from '../dom/keep.js';
import { crownOf } from './bodyBox.js';
import { bossNear } from './bossSlip.js';

const MAX = 6;

export function createLifeBars() {
  const el = make('div', 'lifebars');
  const bars = Array.from({ length: MAX }, () => { const b = make('i', 'lifebar'); el.appendChild(b); return b; });
  return {
    el,
    update(run, view) {
      const boss = bossNear(run);
      let n = 0;
      for (const c of run.creatures) {
        if (n >= MAX || c.mode === 'dead' || c.hp >= c.max || c === boss) continue;
        const at = view.project(c.x, c.y + crownOf(c) + 0.15, c.z);
        if (!at.on) continue;
        const b = bars[n++];
        show(b, true);
        style(b, '--k', Math.max(0, c.hp / c.max).toFixed(2));
        b.style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px) translate(-50%,-100%)';
      }
      for (let i = n; i < MAX; i++) show(bars[i], false);
    },
  };
}
