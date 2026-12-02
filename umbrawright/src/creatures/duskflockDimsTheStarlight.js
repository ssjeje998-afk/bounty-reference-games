// THE DUSKFLOCK: a hundred small black birds that fly as one. They never touch you and never hurt you. They wheel
// over your fire and dim the stars by half, and under them the night is half blind: eyes in the dark show at half the
// distance and the chalk edge of your light fades, so everything else arrives with half the warning. Their
// counter is NOISE: shake a BONE RATTLE and the flock scatters, dropping a feather. Smoke moves them on too.
import { fireSource } from '../light/fireLightIsTheSafeGround.js';
import { noteCountered } from '../score/nightsSurvived.js';
import { dropFromCreature } from '../gather/gatherFromTheFarGrounds.js';
import { CREATURE_KINDS } from './creatureKinds.js';

export function stepDuskflock(world, flock, dt) {
  const kind = CREATURE_KINDS.duskflock;
  const fire = world.fire;
  const wheelAt = (fireSource(world)?.radius ?? 4) * 0.7 + 1.5;
  const fromFire = Math.hypot(flock.x - fire.x, flock.z - fire.z);
  flock.stride += dt * 3;
  if (fromFire > wheelAt + 0.6 && !flock.arrived) {
    const toward = Math.atan2(fire.z - flock.z, fire.x - flock.x);
    flock.x += Math.cos(toward) * kind.speed * dt;
    flock.z += Math.sin(toward) * kind.speed * dt;
    flock.facing = toward;
    flock.eta = (fromFire - wheelAt) / kind.speed;
    say(flock, 'COMING OVER THE TREES', false);
    return;
  }
  flock.arrived = true;
  flock.angle = (flock.angle ?? Math.atan2(flock.z - fire.z, flock.x - fire.x)) + dt * 0.55;
  flock.x = fire.x + Math.cos(flock.angle) * wheelAt;
  flock.z = fire.z + Math.sin(flock.angle) * wheelAt;
  flock.facing = flock.angle + Math.PI / 2;
  flock.eta = 0;
  flock.wheeled = (flock.wheeled ?? 0) + dt;
  world.flockOverhead = 1;
  say(flock, 'WHEELING OVERHEAD: EYES SHOW AT HALF THE DISTANCE', true);
  if ((world.smokeFor ?? 0) > 0) {
    world.floats.push({ text: 'YOUR SMOKE MOVED THE FLOCK ON', x: flock.x, z: flock.z, age: 0, colour: '#ffe2a0', big: true });
    flock.leaving = true;
  } else if (flock.wheeled > kind.wheelsFor) flock.leaving = true;
}

/** How much of the starlight is left: the warnings and the chalk edge read this. */
export function starlightUnderTheFlock(world) {
  return world.flockOverhead ? FLOCK_LEAVES_STARLIGHT : 1;
}

export const FLOCK_LEAVES_STARLIGHT = 0.5;

/** THE COUNTER: a rattle shaken within earshot scatters every flock and sends a pilfer bolting. */
export function shakeTheRattle(world, heardWithin) {
  const player = world.player;
  world.sounds.push('snap');
  world.puffs.push({ kind: 'dust', x: player.x, z: player.z, y: 1.2, age: 0 });
  let scattered = 0;
  for (const creature of world.creatures) {
    if (creature.gone || Math.hypot(creature.x - player.x, creature.z - player.z) > heardWithin) continue;
    if (creature.kind === 'duskflock') {
      creature.gone = true;
      scattered += 1;
      world.stats.creaturesDriven += 1;
      noteCountered(world, 'duskflock');
      dropFromCreature(world, creature);
      world.puffs.push({ kind: 'ink', x: creature.x, z: creature.z, y: 3, age: 0 });
    } else if (creature.kind === 'pilfer' && creature.state !== 'bolt') {
      creature.state = 'bolt';
      creature.carrying = null;
    }
  }
  world.floats.push({ text: scattered ? 'THE FLOCK SCATTERS: THE STARS ARE BACK' : 'RATTLE!', x: player.x, z: player.z, age: 0, colour: '#ffe2a0', big: scattered > 0 });
}

function say(flock, doing, urgent) {
  flock.doing = doing;
  flock.urgent = urgent;
}
