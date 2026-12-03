// The plant-now advisor: for each seed in the pouch, when would it ripen if sown today, does that land
// on a market, an order or the fair, and does the frost or the season's end get there first?
import { cropById, SEASON_DAYS } from './cropBook.js';
import { FIRST_FROST, dateLabel } from './calendar.js';

export function adviseSowing(g, limit = 3) {
  const season = Math.floor(g.doy / SEASON_DAYS);
  const end = (season + 1) * SEASON_DAYS - 1;
  const now = [], late = [];
  for (const [id, n] of Object.entries(g.pouch)) {
    if (!n) continue;
    const crop = cropById[id];
    const ripe = g.doy + Math.ceil(crop.days * 1.1);
    if (!crop.seasons.includes(season)) { late.push({ id, name: crop.name, why: 'not a crop for this season' }); continue; }
    if (crop.tender && g.doy < FIRST_FROST && ripe >= FIRST_FROST) { late.push({ id, name: crop.name, why: `frost on ${dateLabel(FIRST_FROST)} beats its ${crop.days} days` }); continue; }
    if (ripe > end && !crop.seasons.includes((season + 1) % 4)) { late.push({ id, name: crop.name, why: `${crop.days} days: ripe after the season ends` }); continue; }
    const day = g.year[Math.min(ripe, g.year.length - 1)];
    const order = g.orders.find((o) => o.state === 'open' && o.items.some((it) => it.id === id) && o.dueDoy >= ripe);
    let why = `ripe ${dateLabel(ripe)}`, score = crop.price / crop.days;
    if (order) { why += ` for ${order.from.split(',')[0]}`; score += 6; }
    else if (day.marks.includes('fair')) { why += ' for the Lantern Fair'; score += 5; }
    else if (day.marks.includes('market')) { why += ', a market Saturday'; score += 3; }
    const cell = bestCellFor(g, crop);
    if (cell) why += ` · ${cell.sun} h sun in ${cell.bed}`;
    now.push({ id, name: crop.name, why, score });
  }
  now.sort((a, b) => b.score - a.score);
  return { now: now.slice(0, limit), late: late.slice(0, 2) };
}

/** The empty cell whose sun hours best match what the crop wants. */
export function bestCellFor(g, crop) {
  let best = null, bestFit = -1e9;
  for (const c of Object.values(g.cells)) {
    if (c.crop) continue;
    const want = (crop.sun[0] + crop.sun[1]) / 2;
    const fit = -Math.abs(c.sun - want) - (c.sun < crop.sun[0] ? 3 : 0);
    if (fit > bestFit) { bestFit = fit; best = c; }
  }
  return best;
}
