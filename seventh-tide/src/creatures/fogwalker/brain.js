// Fogwalker mind: comes only while you move with a lit lamp; stands when you stand; a brazier or the horn holds it.
import { fogwalker as S } from './stats.js';
import { embraceTell } from './tell.js';
import { go, face } from '../steer.js';
import { startTell, setMode } from '../mind.js';
import { strikePlayer } from '../../combat/strike.js';
import { worn } from '../../inventory/wear.js';
import { fixtureNear } from '../../build/fixtureNear.js';

/** Is the player safe beside a burning brazier on a deck? */
function braziered(run) {
  if (!run.player.onDeck) return false;
  const b = fixtureNear(run, 'brazier', 6);
  return !!b && b.tile.lit;
}

export function think(run, c, dt, s) {
  const safe = braziered(run);
  switch (c.mode) {
    case 'strike':
      if (strikePlayer(run, c, c.last, S.damage, 1) === 'hit') run.player.warmth = Math.max(0, run.player.warmth - (run.player.toddy > 0 || worn(run, 'hood') ? S.takes * 0.4 : S.takes));
      c.cool = 3.5;
      setMode(c, 'recover');
      break;
    case 'recover':
      if (c.modeT > 2) setMode(c, 'idle');
      break;
    case 'flee':
      go(run, c, c.x * 2 - s.px, c.z * 2 - s.pz, S.run, dt, {});
      if (c.modeT > c.fleeFor) setMode(c, 'idle');
      break;
    default: {
      const drawn = run.player.lampLit && !s.still;
      face(c, s.px, s.pz, dt, 2);
      if (safe && s.d < S.hush) { setMode(c, 'flee'); c.fleeFor = 3; break; }
      c.mode = drawn ? 'stalk' : 'idle';
      if (drawn && s.d > 2.4) go(run, c, s.px, s.pz, S.speed, dt, {});
      if (s.d < S.reach && c.cool <= 0 && !safe) startTell(run, c, { ...embraceTell, x: s.px, z: s.pz, yaw: s.yaw });
    }
  }
}
