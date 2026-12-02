// Every hand, once a step: waiting, following, in the punt, at a post, or down until dawn.
import { follow, ride, comeHome, stand, inReachOfHome } from './walk.js';
import { guard } from './guard.js';
import { fish } from './fishing.js';
import { mend } from './mending.js';
import { DUCKS } from './hurt.js';
import { HAND_HP, WORK } from './roster.js';
import { effort } from './lightPost.js';

const POSTS = {
  light: () => 'tend',
  guard,
  nets: (run, h, dt, hours) => fish(run, h, hours),
  mend: (run, h, dt, hours) => mend(run, h, hours),
  rest(run, h, dt, hours) {
    h.hp = Math.min(HAND_HP, h.hp + WORK.rest.perHour * effort(h) * hours);
    return 'sit';
  },
};

const STATES = {
  waiting: () => 'wave',
  down: () => 'down',
  following: (run, h, dt) => follow(run, h, dt),
  aboard: (run, h) => ride(run, h),
  home(run, h, dt, hours) {
    const work = POSTS[h.post](run, h, dt, hours);
    return stand(run, h, dt) ? 'walk' : work;
  },
};

/** Advance the hands by dt seconds and `hours` game hours. */
export function stepHands(run, dt, hours) {
  for (const h of run.hands) {
    h.hurtT = Math.max(0, h.hurtT - dt);
    h.poseT += dt;
    let pose = STATES[h.state](run, h, dt, hours);
    if ((h.state === 'following' || h.state === 'aboard') && inReachOfHome(h)) comeHome(run, h);
    if (h.state === 'down') pose = 'down';
    else if (h.hurtT > DUCKS - 0.5) pose = 'hurt';
    if (pose !== h.pose) { h.pose = pose; h.poseT = 0; }
  }
}
