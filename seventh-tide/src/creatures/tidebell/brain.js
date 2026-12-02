// Tidebell mind: drifts on the flood toward the brightest light near it, and stings whoever carries one.
import { tidebell as S } from './stats.js';
import { stingTell } from './tell.js';
import { go, wander } from '../steer.js';
import { startTell, setMode } from '../mind.js';
import { strikePlayer } from '../../combat/strike.js';
import { lampList } from '../../light/lampList.js';
import { nearestDecoy, sinkDecoy } from '../../light/decoys.js';

const OPTS = { minDepth: S.minDepth, solid: true };

/** The lamp it drifts to: a decoy before anything, then the nearest. */
function lure(run, c) {
  const decoy = nearestDecoy(run, c.x, c.z, S.sees);
  if (decoy) return decoy;
  let best = null;
  for (const l of lampList(run)) {
    const d = Math.hypot(l.x - c.x, l.z - c.z);
    if (l.kind !== 'beacon' && d < S.sees && (!best || d < best.d)) best = { x: l.x, z: l.z, d, kind: l.kind };
  }
  return best;
}

export function think(run, c, dt, s) {
  if (c.mode === 'strike') {
    if (strikePlayer(run, c, c.last, S.damage, 1) === 'hit') run.player.stamina = Math.max(0, run.player.stamina - 25);
    c.cool = 2.6;
    setMode(c, 'recover');
    return;
  }
  if (c.mode === 'recover') { if (c.modeT > 1) setMode(c, 'roam'); return; }
  const touch = s.sea > 0.3 && (!run.player.onDeck || s.level > run.player.y - 0.75);
  if (s.d < S.reach && touch && c.cool <= 0) { startTell(run, c, { ...stingTell, x: c.x, z: c.z, yaw: s.yaw }); return; }
  const l = lure(run, c);
  if (!l) { wander(run, c, c.hx, c.hz, 14, S.speed * 0.5, dt, OPTS); return; }
  c.mode = 'stalk';
  go(run, c, l.x, l.z, S.speed, dt, OPTS);
  if (l.f && l.d < 1.4) { sinkDecoy(run, l.f); c.cool = 4; }
}
