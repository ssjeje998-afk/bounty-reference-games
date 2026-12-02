// Sun, moon and the dark block of night on the scroll; and the moon's outline at any phase, the same the sky prints.
import { BOX } from './tideWave.js';

const xOf = (h) => BOX.x0 + (h / 24) * (BOX.x1 - BOX.x0);
const NIGHT = '#2b4470';

/** moonPath(x, y, r, f) -> the lit part of the disc: its right limb, and a terminator that is straight at half. */
export function moonPath(x, y, r, f) {
  const rx = (Math.abs(1 - 2 * f) * r).toFixed(2);
  return 'M' + x + ' ' + (y - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + r) + 'A' + rx + ' ' + r + ' 0 0 ' + (f < 0.5 ? 0 : 1) + ' ' + x + ' ' + (y - r) + 'Z';
}

/** The night half of the day, 18:00 to 06:00. */
export function nightBlock() {
  const x = xOf(12);
  return '<rect x="' + x + '" y="4" width="' + (BOX.x1 - x) + '" height="' + (BOX.y1 - 4) + '" fill="' + NIGHT + '"/>';
}

/** The sun at noon; the moon at midnight as full as the night's. */
export function sunMoon(fullness) {
  const mx = xOf(18);
  return '<circle cx="' + xOf(6) + '" cy="15" r="7.5" fill="var(--red)"/><circle cx="' + mx + '" cy="17" r="10" fill="#3b5687"/><path d="' + moonPath(mx, 17, 10, Math.max(0, Math.min(1, fullness))) + '" fill="#f7e7b8"/>';
}
