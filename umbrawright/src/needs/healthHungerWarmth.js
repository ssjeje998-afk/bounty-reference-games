// Three needs, each 0..100. Hunger falls all the time; warmth falls in the dark, the wind and the rain and comes
// back in firelight; health drains when either is empty and mends slowly when both are well.
import { hitLanded } from '../feel/hitsAndPickupsReadInstantly.js';
import { clockOf } from '../daynight/duskCountdownAndLongShadows.js';
import { fireSource, radiusToward } from '../light/fireLightIsTheSafeGround.js';
import { shadowFallsOn } from '../build/everythingBuiltCastsAShadow.js';
import { heldTool, isWearing } from '../inventory/beltOfSixSlots.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';
import { BUILDABLE_PIECES } from '../build/buildablePieces.js';
import { frostChillOn } from '../weather/frostBitesThroughTheFirelight.js';
import { rainChillOn } from '../weather/rainShrinksTheFire.js';
import { windChillOn } from '../weather/windBendsTheLight.js';
import { clamp } from '../world/compassWords.js';

export function stepNeeds(world, dt) {
  const player = world.player;
  const working = player.work ? 1.5 : 1;
  // A bitter tonic steadies the stomach: hunger falls half as fast while it lasts.
  player.steadyFor = Math.max(0, (player.steadyFor ?? 0) - dt);
  player.hunger = clamp(player.hunger - HUNGER_PER_SECOND * working * (player.steadyFor > 0 ? 0.5 : 1) * dt, 0, 100);
  player.warmth = clamp(player.warmth + warmthChange(world) * dt, 0, 100);
  if (player.hunger <= 0) hurtBy(world, 1.6 * dt, 'HUNGER');
  if (player.warmth <= 0) hurtBy(world, 1.3 * dt, 'COLD');
  if (player.hunger > 45 && player.warmth > 35 && player.health < 100) player.health = Math.min(100, player.health + 0.9 * dt);
  player.hurt = Math.max(0, player.hurt - dt * 2.2);
  player.safeFor = Math.max(0, player.safeFor - dt);
}

export const HUNGER_PER_SECOND = 0.36;

/** Warmth gained (+) or lost (-) per second where the player stands right now. */
export function warmthChange(world) {
  const player = world.player;
  const clock = clockOf(world);
  const wind = windChillOn(world, player.x, player.z);
  const rain = rainChillOn(world, player.x, player.z);
  // Clothing answers cold: a fur cloak keeps out a share of everything that chills you.
  const kept = isWearing(world.belt, 'furCloak') ? 1 - ITEM_KINDS.furCloak.keepsWarm : 1;
  let change = 1.2 - (clock.darkness * 3.1 + wind * 1.5 + rain * 1.8 + frostChillOn(world)) * kept;
  // A pitch brazier is a small hearth of its own.
  for (const piece of world.pieces) {
    const made = BUILDABLE_PIECES[piece.kind];
    if (made.warms && !piece.fallen && Math.hypot(piece.x - player.x, piece.z - player.z) < made.lightRadius * 0.7) change += made.warms;
  }
  const fire = fireSource(world);
  if (fire) {
    const distance = Math.hypot(player.x - fire.x, player.z - fire.z);
    const reach = radiusToward(fire, Math.atan2(player.z - fire.z, player.x - fire.x));
    if (distance < reach && !shadowFallsOn(world.light.casters, fire.x, fire.z, player.x, player.z)) change += 6.2 * (1 - (distance / reach) * 0.6);
  }
  if (heldTool(world.belt) === 'torch') change += 1.4;
  return change;
}

export function hurtBy(world, amount, cause) {
  const player = world.player;
  if (world.over) return;
  player.health = Math.max(0, player.health - amount);
  if (player.health <= 0) {
    world.stats.diedOf = cause;
    world.over = { cause, at: world.time };
    world.sounds.push('death');
  }
}

/** A creature's blow: flashes, shakes the camera and gives a moment of mercy before the next can land. */
export function strikePlayer(world, damage, cause) {
  const player = world.player;
  if (player.safeFor > 0 || world.over) return false;
  hurtBy(world, damage, cause);
  player.hurt = 1;
  player.safeFor = 0.7;
  world.shake = 0.5;
  world.stats.hitsTaken += 1;
  world.sounds.push('hurt');
  hitLanded(world, player.x, 1.6, player.z, damage, '#ff5a4a');
  world.shake = 0.5;
  return true;
}
