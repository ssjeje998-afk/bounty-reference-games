// The year on the roof: 4 seasons of 28 days, a weather forecast for every day, and the dates that
// matter — Saturday street markets, the Lantern Fair that closes each season, a heatwave in high
// summer and the first frost of autumn.
import { makeRng } from './rng.js';
import { SEASONS, SEASON_DAYS } from './cropBook.js';

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const WEATHER_ODDS = [
  { sun: 0.42, cloud: 0.3, rain: 0.22, wind: 0.06 }, // spring
  { sun: 0.62, cloud: 0.2, rain: 0.12, storm: 0.06 }, // summer
  { sun: 0.3, cloud: 0.32, rain: 0.28, wind: 0.1 }, // autumn
  { cloud: 0.4, sun: 0.2, rain: 0.2, frost: 0.2 }, // winter
];
const TEMPS = [[11, 18], [19, 27], [9, 17], [1, 8]];

export const FIRST_FROST = SEASON_DAYS * 2 + 17; // autumn day 18
export const HEATWAVE = [SEASON_DAYS + 14, SEASON_DAYS + 16]; // summer days 15–17

/** Builds all 112 days: { doy, season, day, weekday, weather, temp, rainMm, marks: [] }. */
export function makeYear(seed) {
  const rng = makeRng(seed ^ 0x5eed);
  const days = [];
  for (let doy = 0; doy < SEASON_DAYS * 4; doy++) {
    const season = Math.floor(doy / SEASON_DAYS), day = (doy % SEASON_DAYS) + 1;
    const odds = WEATHER_ODDS[season];
    let r = rng.next(), weather = 'cloud';
    for (const [k, p] of Object.entries(odds)) { if ((r -= p) <= 0) { weather = k; break; } }
    const [lo, hi] = TEMPS[season];
    let temp = Math.round(rng.range(lo, hi));
    const marks = [];
    if (doy >= HEATWAVE[0] && doy <= HEATWAVE[1]) { weather = 'heat'; temp = 31 + (doy - HEATWAVE[0]); marks.push('heat'); }
    if (doy === FIRST_FROST) { weather = 'frost'; temp = -1; marks.push('frost'); }
    if (season === 3 && weather === 'frost') marks.push('frost');
    const weekday = WEEKDAYS[doy % 7];
    if (weekday === 'Sat') marks.push('market');
    if (day === SEASON_DAYS) marks.push('fair');
    const rainMm = weather === 'rain' ? Math.round(rng.range(4, 11)) : weather === 'storm' ? Math.round(rng.range(12, 20)) : 0;
    if (rainMm) marks.push('rain');
    days.push({ doy, season, seasonName: SEASONS[season], day, weekday, weather, temp, rainMm, marks });
  }
  return days;
}

/** The days left in this season after `doy`, and whether a crop of `days` would ripen before the fair / frost. */
export function seasonWindow(doy, growDays) {
  const season = Math.floor(doy / SEASON_DAYS);
  const end = (season + 1) * SEASON_DAYS - 1;
  return { ripeDoy: doy + growDays, fairDoy: end, beforeFair: doy + growDays <= end, frostFirst: doy < FIRST_FROST && doy + growDays >= FIRST_FROST };
}

export function dateLabel(doy) {
  const season = Math.floor(doy / SEASON_DAYS), day = (doy % SEASON_DAYS) + 1;
  return `${SEASONS[season]} ${day}`;
}
