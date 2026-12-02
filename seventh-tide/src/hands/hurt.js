// Blows and deep water: a hand is hurt, goes down, and is up again at dawn. Nobody is killed.
import { STATS } from '../creatures/stats.js';
import { inShape } from '../combat/reach.js';
import { modeOf } from '../body/difficulty.js';
import { push, note } from '../run/events.js';
import { handById } from './roster.js';

/** A hand keeps low: it takes half of what the keeper would, and once hit it ducks for a while. */
const SHARE = 0.5;
export const DUCKS = 4;
const ABOVE = 0.9;

/** A hand goes down until dawn. */
export function drop(run, h) {
  Object.assign(h, { state: 'down', hp: 0, aim: null, mark: null });
  run.stats.night.handsDown = (run.stats.night.handsDown || 0) + 1;
  note(run, handById[h.id].name + ' is down until dawn.');
  push(run, { type: 'hand', id: h.id, what: 'down' });
}

/** A creature's blow on whoever stands in it: the hands too, if it can reach up to them. */
export function strikeHands(run, c, shape, n) {
  for (const h of run.hands) {
    if ((h.state !== 'home' && h.state !== 'following') || h.hurtT > 0 || !inShape(shape, h.x, h.z, 0.2)) continue;
    if (h.y - c.y > STATS[c.kind].tall + ABOVE) continue;
    h.hp -= n * SHARE * modeOf(run).hurt;
    h.hurtT = DUCKS;
    push(run, { type: 'hand', id: h.id, what: 'hurt', x: h.x, y: h.y, z: h.z });
    if (h.hp <= 0) drop(run, h);
  }
}
