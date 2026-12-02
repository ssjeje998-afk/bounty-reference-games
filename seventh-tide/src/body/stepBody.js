// One body, once a step: hunger, wetness, warmth, stamina, mending, and what their lack costs.
import { stepHunger } from './hunger.js';
import { stepWetness } from './wetness.js';
import { stepWarmth } from './warmth.js';
import { stepStamina } from './stamina.js';
import { stepMending, hurt } from './health.js';
import { die } from './death.js';
import { warn } from '../run/events.js';

/** Advance the body by dt seconds and `hours` game hours; `drain` is the stamina movement costs a second. */
export function stepBody(run, dt, hours, drain) {
  const p = run.player;
  const starve = stepHunger(run, hours, drain > 0 ? 1 : 0.2);
  stepWetness(run, hours);
  const freeze = stepWarmth(run, hours);
  const drowning = stepStamina(run, dt, drain);
  if (starve) hurt(run, starve * hours, 'hunger', true);
  if (freeze) hurt(run, freeze * hours, 'cold', true);
  if (drowning) hurt(run, 4.5 * dt, 'drowned', true);
  stepMending(run, hours);
  if (p.hunger < 25) warn(run, 'hunger', 'Hunger is low: eat, or boil broth', 6);
  if (p.warmth < 25) warn(run, 'warmth', 'You are losing warmth: fire, roof or dry ground', 6);
  if (drowning) warn(run, 'drown', 'Strength gone in deep water', 0.4);
  if (p.health <= 0) die(run, p.lastHurt || 'cold');
}
