// Longshank mind: hunts by dusk and night, sees what moves or shines, never steps into lamplight.
import { longshank as S } from './stats.js';
import { billTell } from './tell.js';
import { go, face, wander } from '../steer.js';
import { startTell, setMode } from '../mind.js';
import { strikePlayer } from '../../combat/strike.js';
import { weatherNow } from '../../weather/stepWeather.js';

/** How far it can see the player now: a still body in the dark is almost nothing. */
export function sightOf(run, c, s) {
  let r = S.sight * weatherNow(run).sight * s.notice;
  if (s.still && !run.player.lampLit) r *= c.mode === 'stalk' ? 0.22 : 0.15;
  else if (s.quiet) r *= 0.5;
  if (!s.night) r = 9;
  return r;
}

/** A low deck and a keeper whose own lamp is dark: it will come a few steps into the Light's ring for that. */
function dares(run, c, s, dt) {
  const p = run.player;
  const tempted = !c.want && s.d < 22 && s.night && !p.lampLit && p.onDeck && p.y - c.y < 2.4 && p.tool !== 'brand';
  c.dare = tempted ? (c.dare || 0) + dt : Math.max(0, (c.dare || 0) - dt * 0.5);
  if (c.dare > 5) { c.boldT = 4; c.dare = 0; }
  c.boldT = Math.max(0, (c.boldT || 0) - dt);
  return c.boldT > 0 && !p.lampLit;
}

export function think(run, c, dt, s) {
  const opts = { maxDepth: S.maxDepth, shun: true, stride: true };
  switch (c.mode) {
    case 'stalk': {
      if (s.d > sightOf(run, c, s) * 1.25) {
        c.lost = (c.lost || 0) + dt;
        if (c.lost > 1.6) { c.lost = 0; setMode(c, 'roam'); }
      } else c.lost = 0;
      const bold = dares(run, c, s, dt);
      c.want = go(run, c, s.px, s.pz, s.d > 14 ? S.run : S.speed, dt, bold ? { ...opts, shun: false } : opts);
      if (!c.want) face(c, s.px, s.pz, dt, 3);
      if (s.d < S.reach && c.modeT > 0.5 && c.cool <= 0 && (bold || s.lit < 0.45)) startTell(run, c, { ...billTell, x: c.x, z: c.z, yaw: s.yaw });
      else if (!s.night && s.d > 14) setMode(c, 'roam');
      break;
    }
    case 'strike':
      strikePlayer(run, c, c.last, S.damage, 4);
      c.cool = 2.2;
      setMode(c, 'recover');
      break;
    case 'recover':
      if (c.modeT > 1.5) setMode(c, 'stalk');
      break;
    case 'flee':
      go(run, c, c.hx, c.hz, S.run, dt, { maxDepth: 9, stride: true });
      if (c.modeT > c.fleeFor) setMode(c, 'roam');
      break;
    default:
      if (s.d < sightOf(run, c, s)) setMode(c, 'stalk');
      else if (s.night) wander(run, c, c.hx * 0.35 + s.px * 0.65, c.hz * 0.35 + s.pz * 0.65, 20, S.speed * 0.8, dt, opts);
      else wander(run, c, c.hx, c.hz, 12, 0.9, dt, { maxDepth: 9, stride: true });
  }
}
