// What the orders remember of dusk: plain numbers, so that what is done tonight can be told from what was done before.
const kills = (run, kind) => run.stats.total.kinds[kind] || 0;

export const litBeacons = (run) => Object.values(run.beacons).filter(Boolean).length;

/** The numbers at dusk. */
export function duskNumbers(run) {
  const { total, night } = run.stats;
  return {
    struck: total.struck, hounds: kills(run, 'brinehound'), crabs: kills(run, 'rakecrab'), lamps: kills(run, 'falselamp'),
    damage: total.damage, lost: night.lost, dodged: night.dodged, built: total.built, crafted: total.crafted, eaten: total.eaten,
    fed: total.fed, beacons: litBeacons(run), down: night.handsDown || 0,
  };
}
