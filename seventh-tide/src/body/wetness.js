// Wetness: wading and rain soak you, a roof and a fire dry you.
import { shelterAt } from '../build/shelter.js';
import { fireNear } from '../light/fireNear.js';
import { worn } from '../inventory/wear.js';

/** Advance wetness 0..1. */
export function stepWetness(run, hours) {
  const p = run.player;
  const cover = shelterAt(run, p.x, p.z);
  let goal = Math.min(1, Math.max(0, p.depth - 0.15) * 0.9);
  const skin = (worn(run, 'waxcoat') ? 0.06 : worn(run, 'oilskin') ? 0.35 : 1) * (worn(run, 'mantle') ? 0.5 : 1);
  if (p.depth > 1.25) goal = 1;
  const rain = run.weather.rain * (1 - cover) * skin;
  const soak = Math.max(goal, rain);
  if (soak > p.wet) p.wet = Math.min(soak, p.wet + hours * (p.depth > 0.8 ? 4 : 0.9) * (p.depth > 0.8 ? 1 : skin));
  else {
    const dry = 0.22 + (fireNear(run, p.x, p.z) ? 0.9 : 0) + (run.weather.wind > 5 && cover < 0.5 ? 0.05 : 0.1);
    p.wet = Math.max(soak, p.wet - hours * dry);
  }
}
