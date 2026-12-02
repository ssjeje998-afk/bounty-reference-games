// The paper pointer under a slip that hangs above a head, and the tail of one that hangs beside its beast.
import { make } from '../dom/make.js';
import { show } from '../dom/keep.js';

const SVG = '<svg viewBox="0 0 24 15" width="24" height="15"><path d="M1 0 L12 13 L23 0 Z" fill="var(--paper)"/><path d="M1 0 L12 13 L23 0" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/></svg>';
const SHORT = 12;

export function pointer() {
  const el = make('i', 'pointer', SVG);
  return {
    el,
    /** Set the pointer under the slip, over the head dx to the right of the slip's middle. */
    aim(above, dx, w) {
      show(el, above);
      if (above) el.style.transform = 'translateX(' + Math.max(-w / 2 + 18, Math.min(w / 2 - 18, dx)).toFixed(1) + 'px)';
    },
  };
}

/** A long tapering tail from the slip's middle, lying under its paper, whose tip reaches a point. */
export function tail() {
  const el = make('i', 'tail');
  return {
    el,
    /** Reach to (dx, dy) from the slip's middle, or draw back in. */
    reach(on, dx = 0, dy = 0) {
      show(el, on);
      if (!on) return;
      el.style.width = Math.max(0, Math.hypot(dx, dy) - SHORT).toFixed(1) + 'px';
      el.style.transform = 'rotate(' + Math.atan2(dy, dx).toFixed(3) + 'rad)';
    },
  };
}
