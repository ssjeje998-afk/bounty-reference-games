// Bring the night's creatures out of the dark at their hour, and let the day's own keep their places.
import { nightPlan } from './nightPlan.js';
import { settleFar } from './reefBells.js';
import { haulOut } from './keener/haul.js';
import { settleGentle } from './settleNew.js';
import { makeCreature } from './make.js';
import { hourOfDay, dayOf } from '../clock/dayClock.js';
import { between, roll } from '../world/dice.js';
import { seaDepthAt } from '../tide/depthAt.js';
import { groundAt } from '../world/terrain.js';
import { placeById } from '../world/places.js';
import { meet } from '../score/nightStats.js';
import { push, note } from '../run/events.js';

const NEED = { longshank: [0, 1.6], falselamp: [0.9, 9], rakecrab: [-9, 9], brinehound: [0.25, 9], undertow: [0.8, 9], ropefish: [0.8, 9], tidebell: [0.5, 9], hermit: [-9, 9], moonmoth: [-9, 9], keener: [-9, 9] };

/** A point 34-52 m from the player whose water suits the kind; the south side first, where the flood comes from. */
export function arrival(run, kind) {
  const p = run.player;
  const [lo, hi] = NEED[kind];
  if (kind === 'undertow') return { x: between(run, -8, 14), z: 60 };
  if (kind === 'keener') return haulOut(run, between(run, -2.2, 2.2));
  let best = null;
  for (let i = 0; i < 40; i++) {
    const a = kind === 'longshank' ? between(run, Math.PI * 0.6, Math.PI * 1.4) : between(run, -1.9, 1.9);
    const r = between(run, 30, 52);
    const x = p.x + Math.sin(a) * r;
    const z = p.z + Math.cos(a) * r;
    if (Math.abs(x) > 228 || Math.abs(z) > 228) continue;
    const depth = seaDepthAt(run, x, z);
    if (depth >= lo && depth <= hi) return { x, z };
    if (!best || depth > best.depth) best = { x, z, depth };
  }
  return lo > 0 ? null : best;
}

/** Spawn whatever the plan says is due. */
export function stepSpawn(run) {
  const h = hourOfDay(run.t);
  const night = dayOf(run.t);
  const hour = h < 6 ? h + 24 : h;
  if (hour < 18.5) return;
  for (const e of nightPlan(run, night)) {
    if (run.spawned[e.key] || hour < e.hour || hour > 28.5) continue;
    const at = arrival(run, e.kind);
    if (!at) continue;
    run.spawned[e.key] = true;
    for (let i = 0; i < e.n; i++) {
      makeCreature(run, e.kind, at.x + (e.n > 1 ? between(run, -2.5, 2.5) : 0), at.z + (e.n > 1 ? between(run, -2.5, 2.5) : 0), { pack: e.key, nightly: true });
    }
    meet(run, e.kind, e.n);
    if (e.kind === 'undertow') undertowComes(run);
  }
}

function undertowComes(run) {
  const u = run.creatures[run.creatures.length - 1];
  if (run.beacons.farstake) { u.hp -= 110; }
  note(run, 'The undertow is in the Black Channel.');
  push(run, { type: 'warn', text: 'THE UNDERTOW IS IN THE CHANNEL' });
}

/** The day's own creatures, set at dawn. */
export function settleDay(run, day) {
  run.creatures = run.creatures.filter((c) => c.mode !== 'dead' && !c.nightly && !c.daily);
  const at = (id, kind, spread, extra) => {
    const p = placeById[id];
    makeCreature(run, kind, p.x + between(run, -spread, spread), p.z + between(run, -spread, spread), { daily: true, ...extra });
  };
  at('rookery', 'longshank', 10);
  if (day > 2) at('chapel', 'longshank', 8);
  at('wreck', 'rakecrab', 4, { warden: true, mode: 'idle' });
  for (let i = 0; i < 3; i++) at('claycut', 'siftworm', 14);
  for (let i = 0; i < 2; i++) at('stakes', 'siftworm', 14);
  for (let i = 0; i < 2 + day; i++) wormOnFlats(run);
  if (day > 1) at('reedsea', 'plucker', 16);
  if (day > 3 && roll(run) < 0.8) at('reedsea', 'plucker', 16);
  settleGentle(run, day);
  settleFar(run, day);
}

function wormOnFlats(run) {
  for (let i = 0; i < 12; i++) {
    const x = between(run, -150, 150);
    const z = between(run, -150, 150);
    const g = groundAt(x, z);
    if (g > -0.7 || g < -1.5 || Math.hypot(x, z) < 45) continue;
    makeCreature(run, 'siftworm', x, z, { daily: true });
    return;
  }
}
