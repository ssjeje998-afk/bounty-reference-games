// The bell line: rings once for each thing that crosses sixteen metres.
import { fixtureNear } from '../build/fixtureNear.js';
import { ROSTER } from './roster.js';
import { push } from '../run/events.js';

const REACH = 16;

/** Ring for anything new inside the line. */
export function ringBells(run) {
  if (!run.placed.bell || run.tick % 12 !== 0) return;
  for (const c of run.creatures) {
    if (c.rung || c.mode === 'dead' || (c.mode === 'lurk' && c.kind === 'siftworm')) continue;
    if (!fixtureNear(run, 'bell', REACH, c.x, c.z)) continue;
    c.rung = true;
    push(run, { type: 'bell', x: c.x, z: c.z, kind: c.kind });
    push(run, { type: 'warn', text: 'Bell: ' + ROSTER[c.kind].name.toLowerCase() + ' inside the line' });
  }
}
