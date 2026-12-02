// A real sun crosses the sky. Shadows lengthen toward dusk, a countdown says how long the daylight lasts, and
// "darkness" (0 by day, 1 at night) is the switch for the whole game: once it is dark only lit ground is safe.
// The daylight is the same length every day; the dark grows night by night (see run/sevenNightsToTheLongestNight).
import { nightSecondsOf } from '../run/sevenNightsToTheLongestNight.js';
import { clamp } from '../world/compassWords.js';

export const DAY_SECONDS = 210;
export const DUSK_AT = 0.56;
export const SUN_DOWN_AT = 0.6;
export const NIGHT_AT = 0.64;
export const DAWN_AT = 0.95;
const LIGHT_SECONDS = NIGHT_AT * DAY_SECONDS;
const DAWN_SECONDS = (1 - DAWN_AT) * DAY_SECONDS;

/** How long the whole of day `dayIndex` lasts: its daylight, its own length of night, and its dawn. */
export function secondsInDay(dayIndex) {
  return LIGHT_SECONDS + nightSecondsOf(dayIndex) + DAWN_SECONDS;
}

function dayAndSecondOf(time) {
  let day = 0;
  let second = Math.max(0, time);
  while (second >= secondsInDay(day)) {
    second -= secondsInDay(day);
    day += 1;
  }
  return { day, second };
}

export function clockOf(world) {
  const { day, second } = dayAndSecondOf(world.time);
  const nightSeconds = nightSecondsOf(day);
  let t;
  if (second < LIGHT_SECONDS) t = second / DAY_SECONDS;
  else if (second < LIGHT_SECONDS + nightSeconds) t = NIGHT_AT + ((second - LIGHT_SECONDS) / nightSeconds) * (DAWN_AT - NIGHT_AT);
  else t = DAWN_AT + ((second - LIGHT_SECONDS - nightSeconds) / DAWN_SECONDS) * (1 - DAWN_AT);
  let phase = 'day';
  if (t >= DAWN_AT) phase = 'dawn';
  else if (t >= NIGHT_AT) phase = 'night';
  else if (t >= DUSK_AT) phase = 'dusk';
  const darkness = t < DUSK_AT ? 0 : t < NIGHT_AT ? (t - DUSK_AT) / (NIGHT_AT - DUSK_AT) : t < DAWN_AT ? 1 : 1 - (t - DAWN_AT) / (1 - DAWN_AT);
  // The sun rises in the east (+x), stands south at noon and sets in the west: its arc is the daylight part of t.
  const arc = clamp(t / SUN_DOWN_AT, 0, 1) * Math.PI;
  const height = Math.max(0.05, Math.pow(Math.sin(arc), 1.4));
  const sun = { x: Math.cos(arc) * 0.95, y: height * 0.9, z: 0.42 };
  const length = Math.hypot(sun.x, sun.y, sun.z);
  sun.x /= length; sun.y /= length; sun.z /= length;
  return {
    t,
    day,
    phase,
    darkness,
    isNight: darkness > 0.5,
    nightSeconds,
    secondsToDusk: t < DUSK_AT ? (DUSK_AT - t) * DAY_SECONDS : 0,
    secondsToDawn: t >= DUSK_AT ? secondsInDay(day) - second : 0,
    sun,
    // How many metres of shadow a one-metre post throws right now: about 0.5 at noon, 6 and more at dusk.
    shadowLength: clamp(Math.hypot(sun.x, sun.z) / Math.max(0.06, sun.y), 0.3, 9),
    hourLabel: hourLabel(t),
  };
}

function hourLabel(t) {
  const hours = (6 + t * 24) % 24;
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 6) * 10;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Sets the world's clock to a fraction of the day (used by new runs and staged scenes). */
export function setTimeOfDay(world, dayIndex, fraction) {
  let start = 0;
  for (let day = 0; day < dayIndex; day += 1) start += secondsInDay(day);
  const night = nightSecondsOf(dayIndex);
  let second;
  if (fraction < NIGHT_AT) second = fraction * DAY_SECONDS;
  else if (fraction < DAWN_AT) second = LIGHT_SECONDS + ((fraction - NIGHT_AT) / (DAWN_AT - NIGHT_AT)) * night;
  else second = LIGHT_SECONDS + night + ((fraction - DAWN_AT) / (1 - DAWN_AT)) * DAWN_SECONDS;
  world.time = start + second;
}
