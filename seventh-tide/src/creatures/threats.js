// What threatens you now, nearest and worst first, for the tags, the arrows and the camera.
import { ROSTER } from './roster.js';
import { STATS } from './stats.js';
import { namingReach, onWatch } from '../build/towers.js';
import { yawTo } from '../world/bearing.js';

const WHAT = {
  tell: 'about to strike', strike: 'striking', stalk: 'stalking you', circle: 'circling', dig: 'breaking your posts', steal: 'after your food',
  recover: 'open: strike now', stagger: 'staggered: strike now', flee: 'giving ground', roam: 'hunting', lurk: 'waiting', idle: 'at rest',
};
const OWN = {
  tidebell: { stalk: 'drifting to your light', roam: 'adrift' },
  ropefish: { steal: 'has your ankle', lurk: 'under the water' },
  hermit: { stalk: 'wants a fixture', steal: 'taking your fixture', flee: 'walking off with it', roam: 'looking for a shell' },
  dartshoal: { circle: 'gathering to leap', tell: 'about to leap' },
  moonmoth: { dig: 'eating your light', stalk: 'coming to your light' },
  keener: { stalk: 'wailing at you', idle: 'hauled out' },
  fogwalker: { stalk: 'coming as you move', idle: 'standing, as you stand', recover: 'full of your warmth' },
};
const WEIGHT = { tell: 30, strike: 30, dig: 16, stalk: 12, circle: 12, steal: 14, lurk: 2, roam: 0, recover: 10, stagger: 10, flee: -14, idle: -8 };

/** Whether a creature can be seen or known at all. */
export function isKnown(run, c) {
  if (c.mode === 'dead' || STATS[c.kind].gentle) return false;
  if ((c.kind === 'siftworm' || c.kind === 'ropefish') && c.mode === 'lurk') return false;
  return true;
}

/** [{ c, id, kind, name, dist, bearing, what, answer, hp, marked }] sorted by how much they matter, at most n. */
export function nearestThreats(run, n = 3, reach = namingReach(run)) {
  const p = run.player;
  const watch = onWatch(run);
  const out = [];
  for (const c of run.creatures) {
    if (!isKnown(run, c)) continue;
    const dist = Math.hypot(c.x - p.x, c.z - p.z) - STATS[c.kind].wide * 0.5;
    if (dist > reach) continue;
    if (c.kind === 'plucker' && c.mode === 'roam') continue;
    const veiled = c.kind === 'falselamp' && c.mode === 'lurk' && !c.marked && !watch;
    const what = (OWN[c.kind] && OWN[c.kind][c.mode]) || WHAT[c.mode] || c.mode;
    out.push({
      c, id: c.id, kind: c.kind, name: veiled ? 'Unknown lamp' : ROSTER[c.kind].name, dist, bearing: yawTo(p.x, p.z, c.x, c.z),
      what: veiled ? 'a keeper, or not' : what, answer: veiled ? '' : ROSTER[c.kind].short, hp: c.hp / c.max, marked: !!c.marked,
      rank: (WEIGHT[c.mode] || 0) + 40 - dist + (c.kind === 'undertow' ? 25 : 0),
    });
  }
  out.sort((a, b) => b.rank - a.rank);
  return out.slice(0, n);
}

/** The worst thing close by, or null. */
export const worstThreat = (run) => nearestThreats(run, 1)[0] || null;
