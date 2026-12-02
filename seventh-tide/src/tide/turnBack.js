// The turn-back sum: how long the walk home is against how long the way stays open.
import { poleHome } from '../punt/rowHome.js';
import { levelAt } from './tideTable.js';
import { THIGH } from './wadeSpeed.js';
import { groundAt } from '../world/terrain.js';
import { HOURS_PER_SECOND } from '../clock/dayClock.js';
import { walkSpeed, wadePace } from '../body/pace.js';

const STEPS = 24;
const HOME_R = 10;

/** { walkSeconds, floodSeconds, margin, cut }: seconds to walk home, seconds until the way floods past the thigh. */
export function turnBack(run) {
  if (run.punt && run.punt.aboard) return poleHome(run);
  const p = run.player;
  const far = Math.hypot(p.x, p.z);
  if (far <= HOME_R) return { walkSeconds: 0, floodSeconds: 999, margin: 999, cut: false };
  const speed = walkSpeed(run);
  const step = (far - HOME_R) / STEPS;
  const level = levelAt(run.t, run.weather.surge);
  let low = 1e9;
  let walkSeconds = 0;
  for (let i = 0; i <= STEPS; i++) {
    const k = 1 - (i * step) / far;
    const g = groundAt(p.x * k, p.z * k);
    walkSeconds += step / (speed * wadePace(run, Math.max(0, level - g)));
    if (g < low) low = g;
  }
  const floodSeconds = secondsUntilDepth(run, low, THIGH);
  return { walkSeconds, floodSeconds, margin: floodSeconds - walkSeconds, cut: floodSeconds <= 0 };
}

/**
 * Seconds until the water stands `depth` over ground height g: 0 if it already does, 999 if not inside a day.
 * The Black Channel holds 0.9 m at low water and can still be waded, so its bed is allowed a little more.
 */
export function secondsUntilDepth(run, g, depth) {
  const limit = g + depth + (g < -2 ? 0.45 : 0);
  if (levelAt(run.t, run.weather.surge) >= limit) return 0;
  for (let h = 0.1; h <= 24; h += 0.1) {
    if (levelAt(run.t + h, run.weather.surge) >= limit) return h / HOURS_PER_SECOND;
  }
  return 999;
}
