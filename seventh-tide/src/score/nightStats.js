// What each night cost and won, counted as it happens.
const blank = () => ({ gathered: 0, built: 0, crafted: 0, struck: 0, eaten: 0, lampHours: 0, lightHours: 0, damage: 0, dodged: 0, lost: 0, closest: 100, dark: 0, met: {} });

/** The stats block of a new run. */
export const newStats = () => ({ night: blank(), nights: {}, total: { ...blank(), fed: 0, walked: 0, kinds: {}, items: {} } });

/** Add to the night's count and the run's. */
export function tally(run, key, n) {
  run.stats.night[key] = (run.stats.night[key] || 0) + n;
  run.stats.total[key] = (run.stats.total[key] || 0) + n;
}

/** Count creatures that came in tonight, by kind. */
export function meet(run, kind, n = 1) {
  const met = run.stats.night.met || (run.stats.night.met = {});
  met[kind] = (met[kind] || 0) + n;
}

/** Close the books on a night at dawn. */
export function closeNight(run, night, extra) {
  run.stats.nights[night] = { ...run.stats.night, ...extra };
  run.stats.total.closest = Math.min(run.stats.total.closest, run.stats.night.closest);
  run.stats.total.lightHours += run.stats.night.lightHours;
  run.stats.total.lost += run.stats.night.lost;
  run.stats.night = blank();
  run.stats.night.closest = run.player.health;
}
