// The whole moon on one page.
import { nightGrade } from './nightGrade.js';

const WORTH = { A: 5, B: 4, C: 3, D: 2, E: 1 };
const RANKS = [[92, 'Keeper of the Hollin Light'], [78, 'Master flatwalker'], [62, 'Flatwalker'], [45, 'Tide-caught'], [0, 'Driftwood']];

/** { won, nights, grade, score, rank, nightsKept, beacons, struck, gathered, built, damage, fed, lightHours, kinds }. */
export function finalGrade(run) {
  const t = run.stats.total;
  const nights = Object.entries(run.stats.nights).map(([n, s]) => ({ night: Number(n), grade: nightGrade(s), closest: s.closest, struck: s.struck }));
  const mean = nights.length ? nights.reduce((a, n) => a + WORTH[n.grade], 0) / nights.length : 0;
  const beacons = Object.values(run.beacons).filter(Boolean).length;
  const won = !!(run.over && run.over.won);
  const score = Math.round(Math.min(7, nights.length) * 5 + mean * 6 + beacons * 5 + (won ? 22 : 0) - Math.min(8, t.lost));
  const rank = RANKS.find(([floor]) => score >= floor)[1];
  const grade = score >= 92 ? 'A' : score >= 78 ? 'B' : score >= 62 ? 'C' : score >= 45 ? 'D' : 'E';
  return { won, nights, grade, score, rank, nightsKept: nights.length, beacons, struck: t.struck, gathered: t.gathered, built: t.built, crafted: t.crafted, damage: Math.round(t.damage), fed: t.fed, lightHours: Math.round(t.lightHours), kinds: t.kinds };
}
