// The undertow's three phases by its health, and its balance: what makes it reel, and what it does on crossing into each.
import { STATS } from '../stats.js';
import { makeCreature } from '../make.js';
import { yawTo } from '../../world/bearing.js';
import { meet } from '../../score/nightStats.js';
import { push, note } from '../../run/events.js';

/** from: the share of its health at which the phase begins. */
export const PHASES = [
  { id: 1, name: 'Feeling for the Light', from: 1 },
  { id: 2, name: 'Breaking posts', from: 0.66 },
  { id: 3, name: 'Its back is open', from: 0.33 },
];

/** Its plates are off in the third phase: every blow does this much. */
export const BARE = 1.35;
/** What a held line and a fire beside it add to its poise each second (it steadies itself by six). */
export const STRAIN = { line: 14, fire: 5 };
/** The hounds it calls, once, and how far behind it they come up. */
const CALLED = 2;
const BEHIND = 16;

/** { n, name, to, k }: the phase, the share at which the next begins, and how far through this one (0..1). */
export function phaseOf(c) {
  const share = Math.max(0, Math.min(1, c.hp / c.max));
  let i = 0;
  while (i + 1 < PHASES.length && share <= PHASES[i + 1].from) i += 1;
  const { id, name, from } = PHASES[i];
  const to = i + 1 < PHASES.length ? PHASES[i + 1].from : 0;
  return { n: id, name, to, k: Math.max(0, Math.min(1, (from - share) / (from - to))) };
}

/** What a blow does to it now: more once its back is open. Any other creature: 1. */
export const bareness = (c) => (c.kind === 'undertow' && phaseOf(c).n === 3 ? BARE : 1);

/** Is it down, and open? */
export const reeling = (c) => c.mode === 'stagger';

/** How near it is to reeling, 0..1; 0 while it reels. */
export const poiseShare = (c) => (reeling(c) ? 0 : Math.max(0, Math.min(1, (c.poise || 0) / STATS[c.kind].poise)));

/** A reeling undertow is not shaken further: it cannot be kept down by blows alone. */
export const unshaken = (c) => c.kind === 'undertow' && reeling(c);

/** It goes down with its head to the deck, and whatever it was about to do is lost. */
export function reel(c) {
  Object.assign(c, { mode: 'stagger', modeT: 0, tell: null, poise: 0, stagger: STATS[c.kind].daze, yaw: yawTo(c.x, c.z, 0, 0) });
}

/** A held line or a fire works on its balance. Nothing for any other creature. */
export function strain(c, n) {
  if (c.kind !== 'undertow' || reeling(c) || c.mode === 'dead' || c.mode === 'flee') return;
  c.poise = (c.poise || 0) + n;
  if (c.poise >= STATS.undertow.poise) reel(c);
}

/** After a blow: enter every phase its health has fallen into. */
export function crossPhases(run, c) {
  const now = phaseOf(c).n;
  while ((c.phase || 1) < now) enter(run, c, PHASES[c.phase || 1]);
}

function enter(run, c, phase) {
  const leaving = c.mode === 'flee';
  c.phase = phase.id;
  push(run, { type: 'phase', kind: 'undertow', n: phase.id, name: phase.name, x: c.x, y: c.y + STATS.undertow.tall * 0.5, z: c.z });
  note(run, 'The undertow: ' + phase.name.toLowerCase() + '.');
  reel(c);
  if (phase.id === 2 && !leaving) callHounds(run, c);
}

/** One small pack, from the deep water behind it. */
function callHounds(run, c) {
  const d = Math.hypot(c.x, c.z) || 1;
  const x = c.x + (c.x / d) * BEHIND;
  const z = c.z + (c.z / d) * BEHIND;
  for (let i = 0; i < CALLED; i++) makeCreature(run, 'brinehound', x + (i - 0.5) * 3, z, { pack: 'called' + c.id, nightly: true });
  meet(run, 'brinehound', CALLED);
  push(run, { type: 'warn', text: 'The undertow has called hounds in' });
}
