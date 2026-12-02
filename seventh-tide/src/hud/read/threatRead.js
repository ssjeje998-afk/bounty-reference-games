// Read the nearest threats and put their doings into a word or two each.
import { nearestThreats } from '../../creatures/threats.js';

const DOING = {
  idle: 'AT REST', roam: 'HUNTING', stalk: 'STALKING YOU', circle: 'CIRCLING', tell: 'ABOUT TO STRIKE', strike: 'STRIKING', recover: 'OPEN: STRIKE',
  flee: 'GIVING GROUND', stagger: 'STAGGERED: STRIKE', dig: 'BREAKING POSTS', steal: 'AFTER YOUR FOOD', lurk: 'WAITING', dead: 'DEAD',
};
const VEIL = 'a keeper, or not';

/** threatRead(run, n) -> [{ c, name, dist, doing, answer, hot, open, veiled }] */
export function threatRead(run, n = 5) {
  return nearestThreats(run, n).map((t) => {
    const veiled = t.what === VEIL;
    return {
      ...t, veiled, name: veiled ? 'UNKNOWN LAMP' : String(t.name || t.c.kind).toUpperCase(), dist: Math.max(0, t.dist), doing: veiled ? '' : DOING[t.c.mode] || String(t.what || '').toUpperCase(),
      hot: t.c.mode === 'tell' || t.c.mode === 'strike' || t.c.mode === 'steal' || t.c.mode === 'dig', open: t.c.mode === 'recover' || t.c.mode === 'stagger',
    };
  });
}
