// The fire is a clock you feed. Fuel is counted in seconds of light; the more fuel, the wider the safe ground.
// Wind and rain make it burn faster, and when it runs out the circle is gone.
import { BUILDABLE_PIECES, SECONDS_OF_LIGHT_PER_WOOD } from '../build/buildablePieces.js';
import { countOf, takeFromBelt } from '../inventory/beltOfSixSlots.js';
import { rainOnTheFire } from '../weather/rainShrinksTheFire.js';
import { windOnTheFire } from '../weather/windBendsTheLight.js';

export function fireRadius(world) {
  const fire = world.fire;
  if (!fire.lit || fire.fuel <= 0) return 0;
  const fed = Math.min(1, fire.fuel / FUEL_FOR_FULL_REACH);
  return (SMALLEST_REACH + (WIDEST_REACH - SMALLEST_REACH) * Math.pow(fed, 0.6)) * rainOnTheFire(world).reach;
}

export const SMALLEST_REACH = 2.6;
export const WIDEST_REACH = 8.2;
export const FUEL_FOR_FULL_REACH = 90;
export const MOST_FUEL = 200;

export function burnTheFireDown(world, dt) {
  const fire = world.fire;
  if (!fire.lit) return;
  fire.fuel -= (dt * windOnTheFire(world).fuelDrain * rainOnTheFire(world).fuelDrain) / hearthMakesFuelLast(world);
  if (fire.fuel <= 0) {
    fire.fuel = 0;
    fire.lit = false;
    world.floats.push({ text: 'THE FIRE IS OUT', x: fire.x, z: fire.z, age: 0, colour: '#ff8a5c' });
    world.sounds.push('snuff');
  }
}

/** Lighting a cold fire takes a flint and a piece of wood; feeding a lit one takes just the wood. */
export function feedOrLightTheFire(world) {
  const fire = world.fire;
  const belt = world.belt;
  if (!fire.lit) {
    if (countOf(belt, 'wood') < 1 || countOf(belt, 'flint') < 1) return { ok: false, why: 'NEEDS 1 WOOD + 1 FLINT' };
    takeFromBelt(belt, 'wood', 1);
    takeFromBelt(belt, 'flint', 1);
    fire.lit = true;
    fire.fuel = SECONDS_OF_LIGHT_PER_WOOD + 12;
    world.stats.firesLit += 1;
    world.sounds.push('light');
    world.floats.push({ text: 'FIRE LIT', x: fire.x, z: fire.z, age: 0, colour: '#ffcf6b' });
    return { ok: true };
  }
  if (countOf(belt, 'wood') < 1) return { ok: false, why: 'NO WOOD TO FEED IT' };
  takeFromBelt(belt, 'wood', 1);
  addFuel(world, SECONDS_OF_LIGHT_PER_WOOD, '+1 WOOD');
  world.stats.woodBurned += 1;
  return { ok: true };
}

export function addFuel(world, seconds, what) {
  const fire = world.fire;
  fire.fuel = Math.min(MOST_FUEL, fire.fuel + seconds);
  fire.flare = 1;
  world.sounds.push('feed');
  world.floats.push({ text: `${what}: +${Math.round(seconds)} s OF LIGHT`, x: fire.x, z: fire.z, age: 0, colour: '#ffcf6b' });
}

export function playerIsAtTheFire(world) {
  return Math.hypot(world.player.x - world.fire.x, world.player.z - world.fire.z) < 2.4;
}

/** A ring of bricks round the fire holds the heat in: the same fuel lasts longer. */
export function hearthMakesFuelLast(world) {
  for (const piece of world.pieces) if (BUILDABLE_PIECES[piece.kind].fuelLasts && !piece.fallen) return BUILDABLE_PIECES[piece.kind].fuelLasts;
  return 1;
}
