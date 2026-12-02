// A blow on a creature: plates, weak moments, knockback, stagger and death.
import { STATS } from '../creatures/stats.js';
import { afterBlow, afterDeath } from '../creatures/afterBlow.js';
import { bareness, unshaken, reel } from '../creatures/undertow/phase.js';
import { yawGap, yawTo } from '../world/bearing.js';
import { push, note } from '../run/events.js';
import { hitstop } from './hitstop.js';
import { spoils } from './spoils.js';
import { tally } from '../score/nightStats.js';

const OPEN = new Set(['recover', 'stagger']);

/** Does the blow from (fx, fz) land on the plated front? A thrust from a deck above goes in between the plates. */
export const onPlate = (c, fx, fz, fromY = -9) => c.kind === 'rakecrab' && !OPEN.has(c.mode) && fromY < c.y + 1.2 && Math.abs(yawGap(c.yaw, yawTo(c.x, c.z, fx, fz))) < 1.25;

/** Wound creature c by n from a point. Returns the damage done. */
export function wound(run, c, n, fx, fz, { push: shove = 0, stagger = 0, kind = 'spear', fromY = run.player.y } = {}) {
  if (c.mode === 'dead') return 0;
  const s = STATS[c.kind];
  const far = kind === 'spikes' || kind === 'hand';
  let dmg = n;
  const crit = OPEN.has(c.mode);
  if (crit) dmg *= s.open || 1.5;
  if (s.misty) dmg *= 0.35;
  dmg *= bareness(c);
  if (kind !== 'spikes' && onPlate(c, fx, fz, fromY)) {
    dmg *= 0.25;
    push(run, { type: 'block', x: c.x, y: c.y + s.tall * 0.5, z: c.z, kind: c.kind });
  }
  c.hp -= dmg;
  c.flash = 0.18;
  c.angry = 8;
  const a = yawTo(fx, fz, c.x, c.z);
  c.kx += Math.sin(a) * shove * s.give;
  c.kz += Math.cos(a) * shove * s.give;
  c.poise = unshaken(c) ? 0 : (c.poise || 0) + dmg + stagger;
  if (kind !== 'spikes') push(run, { type: 'hit', x: c.x, y: c.y + s.tall * 0.6, z: c.z, n: Math.round(dmg), kind: c.kind, crit });
  if (c.hp <= 0) return slay(run, c, dmg, far);
  afterBlow(run, c, dmg, kind);
  if (c.poise >= s.poise) {
    c.poise = 0;
    c.mode = 'stagger';
    c.modeT = 0;
    c.tell = null;
    c.stagger = s.daze;
    if (c.kind === 'undertow') reel(c);
    if (!far) hitstop(run, 0.08);
  } else if (!far) hitstop(run, crit ? 0.06 : 0.035);
  return dmg;
}

function slay(run, c, dmg, far) {
  const s = STATS[c.kind];
  c.hp = 0;
  c.mode = 'dead';
  c.modeT = 0;
  c.tell = null;
  afterDeath(run, c, run.player);
  tally(run, 'struck', 1);
  run.stats.total.kinds[c.kind] = (run.stats.total.kinds[c.kind] || 0) + 1;
  if (run.stats.total.kinds[c.kind] === 1) note(run, 'First ' + c.kind + ' struck down.');
  spoils(run, c);
  push(run, { type: 'kill', kind: c.kind, x: c.x, y: c.y + s.tall * 0.4, z: c.z });
  if (!far) hitstop(run, s.gentle ? 0.05 : 0.11);
  return dmg;
}
