// The dawn report: what the night was, and what the next one will be.
import { nightGrade } from './nightGrade.js';
import { nightCounts } from '../creatures/nightPlan.js';
import { ROSTER } from '../creatures/roster.js';
import { highWater } from '../tide/tideTable.js';
import { floodForecast } from '../tide/floodForecast.js';
import { weatherOfWatch } from '../weather/plan.js';
import { WEATHERS } from '../weather/kinds.js';
import { wrackCount } from '../tide/wrackLine.js';

/** { night, gathered, built, crafted, struck, eaten, lampHours, lightHours, damageTaken, dodged, lost, closest, grade, wrack, next }. */
export function dawnReport(run, night) {
  const s = run.stats.nights[night] || run.stats.night;
  const counts = nightCounts(run, night + 1);
  return {
    night, gathered: s.gathered, built: s.built, crafted: s.crafted, struck: s.struck, eaten: s.eaten, lampHours: s.lampHours, lightHours: s.lightHours,
    damageTaken: Math.round(s.damage), dodged: s.dodged, lost: s.lost, closest: Math.round(s.closest), high: highWater(run, night), grade: nightGrade(s),
    wrack: wrackCount(run.seed, night),
    next: {
      night: night + 1, high: highWater(run, night + 1), flood: floodForecast(run, night + 1),
      weather: WEATHERS[weatherOfWatch(run.seed, night * 4 + 2)].name,
      threats: Object.entries(counts).map(([kind, n]) => ({ kind, n, name: ROSTER[kind].name, answer: ROSTER[kind].answer })),
    },
  };
}
