// The guard post: a stone at the nearest hunting beast, or from Dunn a net over whatever rushes.
import { WORK } from './roster.js';
import { effort } from './lightPost.js';
import { STATS } from '../creatures/stats.js';
import { wound } from '../combat/wound.js';
import { letGo } from '../creatures/ropefish/brain.js';
import { yawTo } from '../world/bearing.js';
import { push } from '../run/events.js';

const FLIGHT = { stone: 0.45, net: 0.3 };
const HUNTING = new Set(['stalk', 'circle', 'tell', 'strike', 'dig', 'steal', 'recover', 'stagger']);
const RUSHES = { brinehound: new Set(['tell']), ropefish: new Set(['tell', 'stalk', 'steal']) };
const W = WORK.guard;

const netted = (c) => RUSHES[c.kind] && RUSHES[c.kind].has(c.mode);
const hunted = (c) => HUNTING.has(c.mode) && !STATS[c.kind].gentle && !STATS[c.kind].misty;

/** The nearest beast this hand would throw at, or null. */
export function quarry(run, h) {
  const wanted = h.id === 'dunn' ? netted : hunted;
  let best = null;
  for (const c of run.creatures) {
    if (c.mode === 'dead' || !wanted(c)) continue;
    const d = Math.hypot(c.x - h.x, c.z - h.z);
    if (d < W.reach && (!best || d < best.d)) best = { c, d };
  }
  return best && best.c;
}

/** Throw when there is something to throw at; returns the pose. */
export function guard(run, h, dt) {
  h.cool = Math.max(0, h.cool - dt * effort(h));
  if (h.aim) return fly(run, h, dt);
  const c = h.cool <= 0 ? quarry(run, h) : null;
  if (!c) return h.pose === 'sling' && h.poseT < 0.6 ? 'sling' : 'idle';
  const net = h.id === 'dunn';
  h.cool = net ? W.netEvery : h.id === 'isk' ? W.bestEvery : W.every;
  h.mark = c.id;
  h.yaw = yawTo(h.x, h.z, c.x, c.z);
  h.aim = { x: c.x, y: c.y + STATS[c.kind].tall * 0.5, z: c.z, t: 0, net };
  h.poseT = 0;
  push(run, { type: 'stone', id: h.id, net, from: { x: h.x, y: h.y + 1.5, z: h.z }, to: { x: h.aim.x, y: h.aim.y, z: h.aim.z } });
  return 'sling';
}

/** The stone or net in the air: it follows what it was thrown at, and lands. */
function fly(run, h, dt) {
  const a = h.aim;
  const c = run.creatures.find((k) => k.id === h.mark && k.mode !== 'dead');
  a.t = Math.min(1, a.t + dt / (a.net ? FLIGHT.net : FLIGHT.stone));
  if (c) Object.assign(a, { x: c.x, y: c.y + STATS[c.kind].tall * 0.5, z: c.z });
  if (a.t < 1) return 'sling';
  h.aim = null;
  h.mark = null;
  if (!c) return 'sling';
  if (a.net) hold(run, c);
  else wound(run, c, h.id === 'isk' ? W.bestHit : W.hit, h.x, h.z, { push: 1, kind: 'hand', fromY: h.y });
  return 'sling';
}

/** A net over it: it stays where it is for a breath or two. */
function hold(run, c) {
  if (c.kind === 'ropefish' && run.player.heldBy === c.id) letGo(run, c);
  Object.assign(c, { mode: 'stagger', modeT: 0, tell: null, stagger: W.netHold, tangled: run.t });
  push(run, { type: 'tangled', kind: c.kind, x: c.x, y: c.y, z: c.z, secs: W.netHold });
}
