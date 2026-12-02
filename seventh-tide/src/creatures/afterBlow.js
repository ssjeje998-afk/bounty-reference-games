// What a blow does besides harm: a hermit's shell cracks, a ropefish lets go, a tidebell bursts, the undertow changes.
import { returnFixture } from '../build/stolen.js';
import { crossPhases } from './undertow/phase.js';
import { letGo } from './ropefish/brain.js';
import { setMode } from './mind.js';
import { push } from '../run/events.js';

/** React to a blow of n damage. */
export function afterBlow(run, c, n, kind) {
  if (c.kind === 'undertow') crossPhases(run, c);
  if (c.kind === 'hermit' && c.shell && n > 2) crack(run, c);
  if (c.kind === 'ropefish' && run.player.heldBy === c.id && (n > 5 || kind === 'gaff' || kind === 'brand')) letGo(run, c);
}

function crack(run, c) {
  c.breaks -= 1;
  push(run, { type: 'block', x: c.x, y: c.y + 1.4, z: c.z, kind: 'hermit' });
  if (c.breaks > 0) return;
  const s = c.shell;
  c.shell = null;
  returnFixture(run, s, c.x, c.z);
  setMode(c, 'flee');
  c.fleeFor = 20;
  c.cool = 60;
}

/** Reactions to a death: whatever it wore or held comes loose. */
export function afterDeath(run, c, p) {
  if (c.shell) returnFixture(run, c.shell, c.x, c.z);
  if (p.heldBy === c.id) p.heldBy = null;
  if (c.kind === 'tidebell') push(run, { type: 'splash', x: c.x, z: c.z, big: false });
}
