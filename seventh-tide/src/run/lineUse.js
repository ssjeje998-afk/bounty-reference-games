// The use key and lamp lines: one oil fills a string for a night.
import { thirstyLine, oilLine } from '../build/lampLines.js';
import { atHand, spendAtHand } from '../inventory/store.js';
import { push } from './events.js';

/** What E would do with a lamp line here, or null. */
export function lineUse(run) {
  const l = thirstyLine(run);
  if (!l) return null;
  const ok = atHand(run, 'oil') > 0;
  return { kind: 'line', id: 'lampline', gx: l.gx, gz: l.gz, edge: l.edge, x: l.x, y: l.y, z: l.z, verb: ok ? 'Oil' : 'No oil for', label: 'the lamp line, ' + l.fuel.toFixed(0) + ' h left' };
}

/** Fill it. */
export function useLine(run) {
  const l = thirstyLine(run);
  if (!l || !atHand(run, 'oil')) return false;
  spendAtHand(run, { oil: 1 });
  oilLine(l);
  push(run, { type: 'fuel', n: 11 });
  return true;
}
