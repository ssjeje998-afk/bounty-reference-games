// The undertow's mind: it comes for the Hollin Light, sweeps at you, slams the deck, and shows its eyes after every second blow.
import { undertow as S } from './stats.js';
import { phaseOf } from './phase.js';
import { sweep, slam, land, beatBack } from './blows.js';
import { go, face } from '../steer.js';
import { setMode } from '../mind.js';
import { roll } from '../../world/dice.js';
import { hourOfDay } from '../../clock/dayClock.js';
import { push, warn } from '../../run/events.js';

const OPTS = { minDepth: 0.8 };
/** How often it sweeps at a keeper in reach, then how often it slams; else it digs at the Light. By phase. */
const CHOICE = { 1: { sweep: 0.55, slam: 0.6 }, 2: { sweep: 0.55, slam: 0.6 }, 3: { sweep: 0.55, slam: 0.3 } };
/** How much faster it digs at the Light once its back is open. */
export const DIGS = { 1: 1, 2: 1, 3: 1.4 };

export function think(run, c, dt, s) {
  const { n } = phaseOf(c);
  const toLight = Math.hypot(c.x, c.z);
  const h = hourOfDay(run.t);
  if (h > 4.2 && h < 12 && c.mode !== 'flee') { setMode(c, 'flee'); c.fleeFor = 60; push(run, { type: 'warn', text: 'The undertow goes out with the water' }); }
  switch (c.mode) {
    case 'strike':
      land(run, c, n);
      if (beatBack(run, c, s, n)) break;
      c.blows = (c.blows || 0) + 1;
      c.cool = 1.6;
      setMode(c, c.blows % 2 === 0 ? 'recover' : 'stalk');
      break;
    case 'recover':
      if (c.modeT > 2.6) setMode(c, 'stalk');
      break;
    case 'dig':
      face(c, 0, 0, dt, 0.8);
      run.light.hp = Math.max(0, run.light.hp - S.drain * DIGS[n] * dt);
      warn(run, 'lighthp', 'The undertow is on the Hollin Light', 0.6);
      if (c.modeT > 4 || s.d < 6) setMode(c, 'stalk');
      break;
    case 'flee':
      go(run, c, c.hx, c.hz, S.run, dt, {});
      break;
    default:
      if (toLight > 9) go(run, c, 0, 0, S.speed, dt, OPTS);
      face(c, s.d < S.reach ? s.px : 0, s.d < S.reach ? s.pz : 0, dt, 0.9);
      if (c.cool > 0 || toLight > 14) break;
      if (s.d < S.reach && roll(run) < CHOICE[n].sweep) sweep(run, c, s);
      else if (roll(run) >= CHOICE[n].slam || !slam(run, c, n)) setMode(c, 'dig');
  }
}
