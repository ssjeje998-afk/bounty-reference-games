// What the keeper can say to a hand: come home, and stand here.
import { handById, postById, HAIL_REACH } from './roster.js';
import { push, note } from '../run/events.js';

/** From the punt a voice and a pole reach further than from the mud. */
const AFLOAT_REACH = 4.5;

/** The waiting hand in reach, or null. */
export function handAt(run) {
  const p = run.player;
  const reach = run.punt && run.punt.aboard ? AFLOAT_REACH : HAIL_REACH;
  return run.hands.find((h) => h.state === 'waiting' && Math.hypot(h.x - p.x, h.z - p.z) < reach) || null;
}

/** Bring the waiting hand in reach along. */
export function hailHand(run) {
  const h = handAt(run);
  if (!h) return false;
  h.state = 'following';
  note(run, 'Found ' + handById[h.id].name + ', ' + handById[h.id].trade + '.');
  push(run, { type: 'hand', id: h.id, what: 'found' });
  return true;
}

/** Give a hand that is home a post to stand. */
export function postHand(run, id, post) {
  const h = run.hands.find((k) => k.id === id);
  if (!h || h.state !== 'home' || !postById[post]) return false;
  if (h.post === post) return true;
  Object.assign(h, { post, work: 0, aim: null, mark: null, cool: 1 });
  push(run, { type: 'hand', id, what: 'post', post });
  return true;
}
