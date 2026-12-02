// STORM: hard rain and hard wind together, and lightning. Rain shrinks the fire while wind bends what is left,
// so the upwind side of the camp is almost dark. Every few seconds lightning lights the whole clearing for an
// instant: every night thing standing in the open flinches back from it, and for that instant you see them all.
import { CREATURE_KINDS } from '../creatures/creatureKinds.js';

export function strikeLightningInAStorm(world, dt) {
  const weather = world.weather;
  world.flash = Math.max(0, (world.flash ?? 0) - dt * 3);
  if (weather.kind !== 'storm' || weather.rain < 0.6) return;
  weather.lightningIn = (weather.lightningIn ?? 6) - dt;
  if (weather.lightningIn > 0) return;
  weather.lightningIn = LIGHTNING_EVERY + world.rng() * 5;
  world.flash = 1;
  world.sounds.push('fall');
  if (!world.light.dark) return;
  for (const creature of world.creatures) {
    const kind = CREATURE_KINDS[creature.kind];
    if (creature.gone || creature.under || kind.crossesLight || kind.byDay) continue;
    // Thrown back from the fire by the flash, and shown for a few seconds wherever it stands.
    const away = Math.atan2(creature.z - world.fire.z, creature.x - world.fire.x);
    creature.x += Math.cos(away) * LIGHTNING_THROWS_BACK;
    creature.z += Math.sin(away) * LIGHTNING_THROWS_BACK;
    creature.flinch = 1;
    creature.posing = false;
    creature.belled = 4;
  }
  world.floats.push({ text: 'LIGHTNING: THEY FLINCH BACK', x: world.player.x, z: world.player.z, age: 0, colour: '#e6ecff', big: true });
}

export const LIGHTNING_EVERY = 7;
export const LIGHTNING_THROWS_BACK = 2.2;
