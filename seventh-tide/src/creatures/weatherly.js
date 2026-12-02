// Creatures the weather brings: the fogwalker with the fog, dartshoals with squalls and gales.
import { makeCreature } from './make.js';
import { setMode } from './mind.js';
import { watchAt } from '../weather/plan.js';
import { daylight, dayOf } from '../clock/dayClock.js';
import { seaDepthAt } from '../tide/depthAt.js';
import { between } from '../world/dice.js';
import { modeOf } from '../body/difficulty.js';
import { meet } from '../score/nightStats.js';
import { push } from '../run/events.js';

/** Bring and dismiss the weather's own. */
export function stepWeatherly(run) {
  if (run.tick % 10) return;
  fogwalkers(run);
  shoals(run);
}

function fogwalkers(run) {
  const thick = run.weather.fog > 0.62 && daylight(run.t) < 0.75 && dayOf(run.t) >= 2;
  const key = 'fog' + watchAt(run.t);
  if (!thick) {
    for (const c of run.creatures) if (c.kind === 'fogwalker' && c.mode !== 'dead' && c.mode !== 'flee' && run.weather.fog < 0.5) { setMode(c, 'flee'); c.fleeFor = 99; c.fading = true; }
    return;
  }
  if (run.spawned[key]) return;
  run.spawned[key] = true;
  const a = between(run, 0, 6.28);
  makeCreature(run, 'fogwalker', run.player.x + Math.sin(a) * 30, run.player.z + Math.cos(a) * 30, { mode: 'idle', weatherly: true });
  meet(run, 'fogwalker');
  push(run, { type: 'warn', text: 'Something tall is standing in the fog' });
}

function shoals(run) {
  const w = run.weather.now;
  if ((w !== 'squall' && w !== 'gale') || dayOf(run.t) < 2) return;
  const slot = Math.floor(run.t / 3.6);
  const key = 'darts' + slot;
  if (run.spawned[key] || run.creatures.some((c) => c.kind === 'dartshoal')) return;
  if (between(run, 0, 1) > 0.02 * modeOf(run).spawn) return;
  for (let i = 0; i < 10; i++) {
    const a = between(run, 0, 6.28);
    const x = run.player.x + Math.sin(a) * 18;
    const z = run.player.z + Math.cos(a) * 18;
    if (seaDepthAt(run, x, z) < 0.6) continue;
    run.spawned[key] = true;
    makeCreature(run, 'dartshoal', x, z, { mode: 'circle', weatherly: true, leaps: 0, spin: a });
    meet(run, 'dartshoal');
    return;
  }
}
