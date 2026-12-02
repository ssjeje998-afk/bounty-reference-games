// Striking: the nearest thing the spear can reach, and the harpoon for lamps that are not lamps.
import { rest } from './legs.js';
import { STATS } from '../creatures/stats.js';

/** A thrust if something is in reach and there is strength for it, else null. */
export function spear(run) {
  const p = run.player;
  if (p.stamina < 25 || p.depth > 1.3) return null;
  let best = null;
  for (const c of run.creatures) {
    if (c.mode === 'dead' || (c.mode === 'lurk' && (c.kind === 'siftworm' || c.kind === 'mudskip')) || c.kind === 'fogwalker') continue;
    const s = STATS[c.kind];
    if (s.flies && c.y > p.y + 2.6) continue;
    const d = Math.hypot(c.x - p.x, c.z - p.z) - s.wide;
    if (d < 2.7 && (!best || d < best.d)) best = { c, d };
  }
  if (!best) return null;
  const i = rest();
  i.aimX = best.c.x;
  i.aimZ = best.c.z;
  i.attack = true;
  return i;
}

/** A throw at a false lamp in range, from dry boards only, else null. */
export function harpoonShot(run) {
  const p = run.player;
  if (!run.gear.harpoon || run.harpoons.length || !p.onDeck || p.depth > 0.5 || p.throwPrev || p.stamina < 30) return null;
  const c = run.creatures.find((k) => k.kind === 'falselamp' && k.mode !== 'dead' && Math.hypot(k.x - p.x, k.z - p.z) < 15);
  if (!c) return null;
  const i = rest();
  i.aimX = c.x;
  i.aimZ = c.z;
  i.throw = true;
  return i;
}
