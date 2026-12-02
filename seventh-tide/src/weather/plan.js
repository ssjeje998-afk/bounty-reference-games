// The season's weather, dealt once per seed: four watches of six hours a day.
import { rng, seedOf } from '../world/hash.js';

export const WATCH_HOURS = 6;
const DECK = ['clear', 'clear', 'haze', 'fog', 'rain', 'squall', 'frost'];

/** The weather of watch k (0 = 06:00-12:00 of day one). */
export function weatherOfWatch(seed, k) {
  if (k < 2) return 'clear';
  if (k === 26 || k === 27) return 'squall';
  const late = second(seed, k);
  const night = k % 4 >= 2;
  if (night && (k === 10 || k === 18) && (seed + k) % 2 === 0) return 'fog';
  if (night && k >= 6 && late < 0.15) return 'gale';
  if (!night && k >= 4 && late > 0.82) return 'heat';
  const roll = rng(seedOf('weather', seed * 17 + k));
  roll();
  const kind = DECK[Math.floor(roll() * DECK.length)];
  if (kind === 'squall' && k < 6) return 'rain';
  if (kind === 'frost' && !night) return 'clear';
  return kind;
}

const second = (seed, k) => {
  const roll = rng(seedOf('late weather', seed * 41 + k));
  roll();
  return roll();
};

/** The watch that time t falls in. */
export const watchAt = (t) => Math.floor(t / WATCH_HOURS);
