// The feats of a run, gathered from the three files beside this one. Twice a second the run's tallies are
// tested against every feat not yet earned; a new one is called out in the world and kept for the run summary.
import { creatureFeats } from './featsOfKnowingTheCreatures.js';
import { survivingAndCampFeats } from './featsOfSurvivingAndCamp.js';
import { landAndTableFeats } from './featsOfTheLandAndTheTable.js';

export function awardFeatsEarned(world, dt) {
  world.featCheckIn = (world.featCheckIn ?? 0) - dt;
  if (world.featCheckIn > 0) return;
  world.featCheckIn = 0.5;
  const stats = world.stats;
  for (const feat of FEATS) {
    if (stats.feats.includes(feat.key) || !feat.earned(stats)) continue;
    stats.feats.push(feat.key);
    world.sounds.push('craft');
    world.floats.push({ text: `FEAT: ${feat.name}`, x: world.player.x, z: world.player.z, age: -0.2, colour: '#ffe2a0', big: true });
  }
}

export const FEATS = [...survivingAndCampFeats(), ...landAndTableFeats(), ...creatureFeats()];

export function featsEarned(stats) {
  return FEATS.filter((feat) => stats.feats.includes(feat.key));
}
