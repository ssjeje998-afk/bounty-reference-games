// Words that rise off the thing that happened, then fade.
import { make, hang } from '../dom/make.js';
import { text, show } from '../dom/keep.js';
import { wordsFor } from './words.js';

const LIFE = 1.15;
const POOL = 18;
const RISE = 46;
const CONTACT = 0.46;
const IN_REACH = 7;

function floater(parent) {
  const node = make('div', 'floater');
  const big = make('b', '');
  const under = make('small', '');
  hang(node, big, under);
  show(node, false);
  parent.appendChild(node);
  return { node, big, under, t: LIFE, x: 0, y: 0, z: 0, drift: 0 };
}

/** Where a word starts: at the thing itself; a blow where spear meets beast; the keeper's own over the hat. */
function startOf(e, w, p) {
  if (w.me || e.x === undefined) return [p.x, p.y + 2.1, p.z];
  if (e.type !== 'hit') return [e.x, e.y === undefined ? p.y + 0.6 : e.y + (e.type === 'pickup' ? 1.45 : 0.4), e.z];
  const k = Math.hypot(e.x - p.x, e.z - p.z) < IN_REACH ? CONTACT : 0;
  return [e.x + (p.x - e.x) * k, Math.min(e.y, p.y + 1.6) + 2.25, e.z + (p.z - e.z) * k];
}

export function createFloaters() {
  const el = make('div', 'floaters');
  const pool = Array.from({ length: POOL }, () => floater(el));
  let next = 0;

  function spawn(e, run) {
    const w = wordsFor(e, run);
    if (!w) return;
    const f = pool[next = (next + 1) % POOL];
    [f.x, f.y, f.z] = startOf(e, w, run.player);
    f.lift = w.me ? pool.filter((k) => k !== f && k.me && k.t < 0.7).length * 30 : 0;
    f.me = !!w.me;
    f.t = 0;
    f.drift = e.type === 'hit' || e.type === 'pickup' ? 0 : ((next % 3) - 1) * 26;
    text(f.big, w.text);
    text(f.under, w.under || '');
    f.node.className = 'floater ' + w.cls;
    show(f.node, true);
  }

  return {
    el,
    /** Where the words stand on the page now, and where they will rise to. */
    get boxes() { return pool.filter((f) => f.t < LIFE && f.node.style.display !== 'none').map((f) => { const r = f.node.getBoundingClientRect(); return { x0: r.left - 6, x1: r.right + 6, y0: r.top - RISE, y1: r.bottom + 4 }; }); },
    update(run, view, dt) {
      for (const e of run.events) spawn(e, run);
      for (const f of pool) {
        if (f.t >= LIFE) continue;
        f.t += dt;
        const at = view.project(f.x, f.y, f.z);
        const k = f.t / LIFE;
        const pop = k < 0.12 ? 0.7 + k * 4 : 1.18 - Math.min(0.18, (k - 0.12) * 1.4);
        show(f.node, f.t < LIFE && at.on);
        f.node.style.opacity = k < 0.65 ? '1' : String(Math.max(0, 1 - (k - 0.65) / 0.35));
        f.node.style.transform = 'translate(' + (at.x + f.drift).toFixed(1) + 'px,' + (at.y - (f.lift || 0) - RISE * Math.sqrt(k)).toFixed(1) + 'px) translate(-50%,-50%) scale(' + pop.toFixed(2) + ')';
      }
    },
  };
}
