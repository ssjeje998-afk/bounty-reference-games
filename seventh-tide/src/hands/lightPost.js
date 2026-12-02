// The lamp trimmers: how much slower the Light burns with hands at its post.
import { WORK, UNFED } from './roster.js';

/** Is this hand at its work? */
export const standing = (h, post) => h.state === 'home' && h.post === post;

/** How well it works: whole, or half when it was not fed at dawn. */
export const effort = (h) => (h.fed ? 1 : UNFED);

/** The share of the Light's burning that is left with the hands at its post. */
export function trimmed(run) {
  let k = 1;
  for (const h of run.hands) if (standing(h, 'light')) k *= 1 - (h.id === 'corrie' ? WORK.light.best : WORK.light.saves) * effort(h);
  return k;
}
