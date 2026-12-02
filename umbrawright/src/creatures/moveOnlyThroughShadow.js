// The night creatures' one law: they may only put a foot where there is no light. Each step they try the
// straight way to their goal and, if that ground is lit or walled, fan out to either side until they find dark
// ground. That is why they pace the chalk edge, and why a shadow lane behind a wall is a door.
import { pieceStandsBetween, pushOutOfPieces } from '../build/piecesBlockTheWay.js';
import { isLit } from '../light/fireLightIsTheSafeGround.js';
import { CREATURE_KINDS } from './creatureKinds.js';

export function stepThroughShadow(world, creature, goalX, goalZ, speed, dt, burnsOn = isLit) {
  const want = Math.atan2(goalZ - creature.z, goalX - creature.x);
  const stride = speed * dt;
  const probe = Math.max(0.7, stride * 2);
  for (const fan of FAN) {
    const heading = want + fan * creature.side;
    const cos = Math.cos(heading);
    const sin = Math.sin(heading);
    if (burnsOn(world, creature.x + cos * probe, creature.z + sin * probe)) continue;
    if (pieceStandsBetween(world, creature.x, creature.z, creature.x + cos * probe, creature.z + sin * probe)) continue;
    creature.x += cos * stride;
    creature.z += sin * stride;
    creature.facing = turnToward(creature.facing, heading, dt * 9);
    creature.stride += stride;
    pushOutOfPieces(world, creature, CREATURE_KINDS[creature.kind].girth);
    return fan === 0 ? 'straight' : 'around';
  }
  // Boxed in by light: turn the other way round next time.
  creature.side = -creature.side;
  return 'held';
}

const FAN = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.75, -1.75, 2.3, -2.3];

/** Caught in light (the fire was fed, a lantern went up): it burns and bolts straight for the dark. */
export function fleeTheLight(world, creature, dt) {
  const kind = CREATURE_KINDS[creature.kind];
  let nearest = null;
  for (const source of world.light.sources) {
    const distance = Math.hypot(creature.x - source.x, creature.z - source.z);
    if (!nearest || distance < nearest.distance) nearest = { source, distance };
  }
  if (!nearest) return;
  const away = Math.atan2(creature.z - nearest.source.z, creature.x - nearest.source.x);
  creature.x += Math.cos(away) * kind.speed * 1.5 * dt;
  creature.z += Math.sin(away) * kind.speed * 1.5 * dt;
  creature.facing = turnToward(creature.facing, away, dt * 10);
  creature.stride += kind.speed * 1.5 * dt;
  creature.health -= kind.burnPerSecond * dt;
  creature.scorch = 1;
  pushOutOfPieces(world, creature, kind.girth);
  if (creature.health <= 0) {
    creature.gone = true;
    world.stats.creaturesDriven += 1;
    world.puffs.push({ kind: 'ink', x: creature.x, z: creature.z, y: kind.eyeHeight, age: 0 });
    world.floats.push({ text: `THE LIGHT TOOK A ${kind.name}`, x: creature.x, z: creature.z, age: 0, colour: '#ffe2a0', big: true });
    world.sounds.push(`die-${creature.kind}`);
  }
}

export function turnToward(from, to, amount) {
  const diff = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + Math.max(-amount, Math.min(amount, diff));
}
