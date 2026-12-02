// How a hand moves: after the keeper, in the punt, and on the deck to where its post is stood.
import { spotOf } from './spots.js';
import { drop } from './hurt.js';
import { HOME_REACH } from './roster.js';
import { WALK } from '../body/pace.js';
import { wadeFactor, CHEST } from '../tide/wadeSpeed.js';
import { waterLevel } from '../tide/tideTable.js';
import { surfaceAt } from '../build/deckHeight.js';
import { yawTo, turnToward } from '../world/bearing.js';
import { push, note } from '../run/events.js';
import { handById } from './roster.js';

const BESIDE = 1.9;
const BOARDS = 4;
const DROWN = 3;
const FLOAT = 1.2;
const ON_DECK = 2.6;

/** Walk toward a point at a speed; true while there is still a way to go. */
function step(run, h, x, z, speed, dt, near) {
  const d = Math.hypot(x - h.x, z - h.z);
  if (d <= near) return false;
  const go = Math.min(speed * dt, d - near);
  h.x += ((x - h.x) / d) * go;
  h.z += ((z - h.z) / d) * go;
  h.yaw = turnToward(h.yaw, yawTo(h.x, h.z, x, z), dt * 8);
  return true;
}

function settle(run, h, dt) {
  const level = waterLevel(run);
  const y = Math.max(surfaceAt(run, h.x, h.z).y, h.state === 'home' ? -9 : level - FLOAT);
  h.y += (y - h.y) * Math.min(1, dt * 9);
}

/** Come after the keeper at walking pace; deep water drowns it slowly. */
export function follow(run, h, dt) {
  const b = run.punt;
  if (b && b.aboard && Math.hypot(b.x - h.x, b.z - h.z) < BOARDS) { h.state = 'aboard'; return 'sit'; }
  const depth = waterLevel(run) - surfaceAt(run, h.x, h.z).y;
  const walking = step(run, h, run.player.x, run.player.z, WALK * wadeFactor(Math.max(0, depth)), dt, BESIDE);
  settle(run, h, dt);
  if (depth > CHEST) {
    h.hp -= DROWN * dt;
    if (h.hp <= 0) drop(run, h);
  }
  return walking ? 'walk' : 'idle';
}

/** Sit in the stern until the keeper steps off, or until there is no punt. */
export function ride(run, h) {
  const b = run.punt;
  if (!b || !b.aboard) { h.state = 'following'; return 'idle'; }
  h.x = b.x - Math.sin(b.yaw) * 1.2;
  h.z = b.z - Math.cos(b.yaw) * 1.2;
  h.y = run.player.y;
  h.yaw = b.yaw;
  return 'sit';
}

export const inReachOfHome = (h) => Math.hypot(h.x, h.z) < HOME_REACH;

/** Home: a place at the Light, and rest until it is given a post. */
export function comeHome(run, h) {
  Object.assign(h, { state: 'home', post: 'rest', work: 0, fed: true });
  note(run, handById[h.id].name + ' is home.');
  push(run, { type: 'hand', id: h.id, what: 'home' });
}

/** Stand where the post is stood; true while walking there. */
export function stand(run, h, dt) {
  const spot = spotOf(run, h);
  const walking = step(run, h, spot.x, spot.z, ON_DECK, dt, 0.15);
  if (!walking && spot.yaw !== undefined && !h.aim) h.yaw = turnToward(h.yaw, spot.yaw, dt * 4);
  settle(run, h, dt);
  return walking;
}
